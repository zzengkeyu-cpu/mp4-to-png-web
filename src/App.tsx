import React, { useState, useRef, useEffect } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { UploadCloud, Settings, Loader2, Download, CheckCircle2, Film } from 'lucide-react';

type Status = 'idle' | 'loading_ffmpeg' | 'ready' | 'processing' | 'zipping' | 'done';

function App() {
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [message, setMessage] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [fps, setFps] = useState<string>('10');
  
  const ffmpegRef = useRef(new FFmpeg());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadFFmpeg();
  }, []);

  const loadFFmpeg = async () => {
    setStatus('loading_ffmpeg');
    setMessage('加载 FFmpeg 核心...');
    const ffmpeg = ffmpegRef.current;
    
    ffmpeg.on('log', ({ message }) => {
      console.log(message);
    });

    ffmpeg.on('progress', ({ progress, time }) => {
      setProgress(Math.round(progress * 100));
      setMessage(`提取帧中... ${Math.round(progress * 100)}%`);
    });

    try {
      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });
      setStatus('ready');
      setMessage('准备就绪');
    } catch (err) {
      console.error(err);
      setMessage('加载失败，请刷新重试或检查网络');
      setStatus('idle');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
      } else {
        alert('请上传有效的视频文件');
      }
    }
  };

  const startConversion = async () => {
    if (!file) return;
    setStatus('processing');
    setProgress(0);
    setMessage('准备视频数据...');
    
    const ffmpeg = ffmpegRef.current;
    try {
      const inputName = 'input.mp4';
      await ffmpeg.writeFile(inputName, await fetchFile(file));
      
      setMessage('开始提取序列帧...');
      // 提取命令：按指定 fps 提取，并以 000.png, 001.png... 格式命名
      await ffmpeg.exec(['-i', inputName, '-vf', `fps=${fps}`, '%03d.png']);
      
      setStatus('zipping');
      setMessage('打包 ZIP 中...');
      setProgress(0);
      
      const zip = new JSZip();
      
      // 读取提取出的图片文件
      const files = await ffmpeg.listDir('.');
      const pngFiles = files.filter(f => f.name.endsWith('.png'));
      
      for (let i = 0; i < pngFiles.length; i++) {
        const fileName = pngFiles[i].name;
        const fileData = await ffmpeg.readFile(fileName);
        zip.file(fileName, fileData);
        setProgress(Math.round(((i + 1) / pngFiles.length) * 100));
        
        // 删除内存中的文件释放空间
        await ffmpeg.deleteFile(fileName);
      }
      
      setMessage('生成下载文件...');
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, `frames_${file.name}.zip`);
      
      await ffmpeg.deleteFile(inputName);
      
      setStatus('done');
      setMessage('转换完成！');
    } catch (err) {
      console.error(err);
      setMessage('处理过程中出现错误');
      setStatus('ready');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-200 font-sans flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-[#141414] rounded-2xl shadow-2xl border border-gray-800 p-8 space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-blue-500/10 rounded-xl mb-2">
            <Film className="w-8 h-8 text-blue-500" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">序列帧提取器</h1>
          <p className="text-gray-500 text-sm">将 MP4 视频在浏览器中一键转换为 PNG 序列帧压缩包</p>
        </div>

        {/* Upload Area */}
        <div 
          className={`relative border-2 border-dashed rounded-xl p-10 transition-colors flex flex-col items-center justify-center text-center cursor-pointer
            ${file ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-700 hover:border-gray-500 hover:bg-gray-800/50'}
            ${status !== 'ready' && status !== 'done' && status !== 'idle' ? 'opacity-50 pointer-events-none' : ''}`}
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            accept="video/*" 
            onChange={handleFileChange}
            disabled={status !== 'ready' && status !== 'done' && status !== 'idle'}
          />
          {file ? (
            <div className="space-y-3">
              <Film className="w-12 h-12 text-blue-400 mx-auto" />
              <div>
                <p className="font-medium text-white">{file.name}</p>
                <p className="text-xs text-gray-500 mt-1">{formatFileSize(file.size)}</p>
              </div>
              <button 
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                onClick={(e) => { e.stopPropagation(); setFile(null); setStatus('ready'); }}
              >
                更换视频
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <UploadCloud className="w-12 h-12 text-gray-500 mx-auto" />
              <div>
                <p className="font-medium text-gray-300">点击或拖拽上传视频文件</p>
                <p className="text-xs text-gray-600 mt-1">支持 MP4 / WebM，建议小于 50MB</p>
              </div>
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="bg-[#1A1A1A] rounded-xl p-5 border border-gray-800 flex items-center justify-between">
          <div className="flex items-center space-x-3 text-gray-300">
            <Settings className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-sm">提取帧率 (FPS)</span>
          </div>
          <select 
            value={fps} 
            onChange={(e) => setFps(e.target.value)}
            disabled={status !== 'ready' && status !== 'done' && status !== 'idle'}
            className="bg-[#242424] border border-gray-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block px-3 py-2 outline-none"
          >
            <option value="5">5 FPS</option>
            <option value="10">10 FPS</option>
            <option value="15">15 FPS</option>
            <option value="24">24 FPS</option>
            <option value="30">30 FPS</option>
          </select>
        </div>

        {/* Action Button & Status */}
        <div className="space-y-4">
          <button
            onClick={startConversion}
            disabled={!file || (status !== 'ready' && status !== 'done')}
            className={`w-full py-4 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center space-x-2
              ${(!file || (status !== 'ready' && status !== 'done')) 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'}`}
          >
            {status === 'loading_ffmpeg' && <><Loader2 className="w-5 h-5 animate-spin" /><span>初始化环境...</span></>}
            {(status === 'ready' || status === 'done' || status === 'idle') && <><Settings className="w-5 h-5" /><span>开始转换</span></>}
            {(status === 'processing' || status === 'zipping') && <><Loader2 className="w-5 h-5 animate-spin" /><span>处理中...</span></>}
          </button>

          {/* Progress Section */}
          {(status === 'processing' || status === 'zipping' || status === 'done') && (
            <div className="bg-[#1A1A1A] rounded-xl p-5 border border-gray-800 space-y-3">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-gray-400">{message}</span>
                <span className="text-blue-400">{progress}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-1.5">
                <div 
                  className="bg-blue-500 h-1.5 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              {status === 'done' && (
                <div className="flex items-center space-x-2 text-green-400 text-sm font-medium pt-2 justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>处理完成，已开始下载！</span>
                </div>
              )}
            </div>
          )}
        </div>
        
      </div>
      
      {/* Footer */}
      <p className="mt-8 text-xs text-gray-600 text-center">
        所有处理均在您的浏览器中完成，不会上传到任何服务器。<br/>保障您的数据隐私与安全。
      </p>
    </div>
  );
}

export default App;
