from datetime import datetime, timedelta
from pathlib import Path

import matplotlib.dates as mdates
import matplotlib.pyplot as plt
from matplotlib.patches import Patch
from matplotlib.ticker import FuncFormatter


DATA = [
    {"date": "20260603", "gift": 99011, "recharge": 69244, "stage": "宰牲节活动期间"},
    {"date": "20260602", "gift": 97019, "recharge": 65992, "stage": "宰牲节活动期间"},
    {"date": "20260601", "gift": 109871, "recharge": 64024, "stage": "宰牲节活动期间"},
    {"date": "20260531", "gift": 85323, "recharge": 55781, "stage": "宰牲节活动期间"},
    {"date": "20260530", "gift": 71573, "recharge": 42574, "stage": "宰牲节活动期间"},
    {"date": "20260529", "gift": 86332, "recharge": 60139, "stage": "宰牲节活动期间"},
    {"date": "20260528", "gift": 82400, "recharge": 54347, "stage": "宰牲节活动期间"},
    {"date": "20260527", "gift": 76681, "recharge": 46343, "stage": "宰牲节活动期间"},
    {"date": "20260526", "gift": 88157, "recharge": 59994, "stage": "宰牲节活动期间"},
    {"date": "20260525", "gift": 94768, "recharge": 59033, "stage": "宰牲节活动期间"},
    {"date": "20260524", "gift": 78510, "recharge": 51729, "stage": "宰牲节活动前10天"},
    {"date": "20260523", "gift": 89269, "recharge": 55951, "stage": "宰牲节活动前10天"},
    {"date": "20260522", "gift": 76818, "recharge": 45370, "stage": "宰牲节活动前10天"},
    {"date": "20260521", "gift": 86548, "recharge": 66204, "stage": "宰牲节活动前10天"},
    {"date": "20260520", "gift": 70104, "recharge": 45440, "stage": "宰牲节活动前10天"},
    {"date": "20260519", "gift": 83748, "recharge": 54714, "stage": "宰牲节活动前10天"},
    {"date": "20260518", "gift": 101946, "recharge": 58273, "stage": "宰牲节活动前10天"},
    {"date": "20260517", "gift": 84076, "recharge": 53651, "stage": "宰牲节活动前10天"},
    {"date": "20260516", "gift": 87182, "recharge": 65545, "stage": "宰牲节活动前10天"},
    {"date": "20260515", "gift": 82815, "recharge": 55360, "stage": "宰牲节活动前10天"},
    {"date": "20260503", "gift": 76433, "recharge": 44760, "stage": "宰牲节同比上月"},
    {"date": "20260502", "gift": 86525, "recharge": 56170, "stage": "宰牲节同比上月"},
    {"date": "20260501", "gift": 95007, "recharge": 49294, "stage": "宰牲节同比上月"},
    {"date": "20260430", "gift": 69197, "recharge": 49515, "stage": "宰牲节同比上月"},
    {"date": "20260429", "gift": 71288, "recharge": 45326, "stage": "宰牲节同比上月"},
    {"date": "20260428", "gift": 74146, "recharge": 50127, "stage": "宰牲节同比上月"},
    {"date": "20260427", "gift": 75071, "recharge": 45273, "stage": "宰牲节同比上月"},
    {"date": "20260426", "gift": 67716, "recharge": 39168, "stage": "宰牲节同比上月"},
    {"date": "20260425", "gift": 69759, "recharge": 48238, "stage": "宰牲节同比上月"},
    {"date": "20260424", "gift": 69756, "recharge": 49307, "stage": "宰牲节同比上月"},
]

STAGE_COLORS = {
    "宰牲节同比上月": "#E8F1FF",
    "宰牲节活动前10天": "#EAF7EA",
    "宰牲节活动期间": "#FFF1D9",
}


def currency_label(value, _):
    return f"${value:,.0f}"


def annotate_point(ax, x, y, color, dy, label=None):
    ax.annotate(
        label or f"${y:,.0f}",
        xy=(x, y),
        xytext=(0, dy),
        textcoords="offset points",
        ha="center",
        va="bottom" if dy > 0 else "top",
        fontsize=8.5,
        color=color,
        bbox={"boxstyle": "round,pad=0.2", "fc": "white", "ec": color, "alpha": 0.9},
        zorder=5,
    )


def main():
    rows = []
    for item in DATA:
        row = item.copy()
        row["dt"] = datetime.strptime(item["date"], "%Y%m%d")
        rows.append(row)
    rows.sort(key=lambda item: item["dt"])

    dates = [item["dt"] for item in rows]
    gifts = [item["gift"] for item in rows]
    recharges = [item["recharge"] for item in rows]

    plt.rcParams["font.sans-serif"] = [
        "Microsoft YaHei",
        "SimHei",
        "Noto Sans CJK SC",
        "Arial Unicode MS",
        "DejaVu Sans",
    ]
    plt.rcParams["axes.unicode_minus"] = False

    fig, ax = plt.subplots(figsize=(16, 8), dpi=160)

    seen_stages = []
    for item in rows:
        if item["stage"] not in seen_stages:
            seen_stages.append(item["stage"])

    for stage in seen_stages:
        stage_rows = [item for item in rows if item["stage"] == stage]
        start = min(item["dt"] for item in stage_rows) - timedelta(hours=12)
        end = max(item["dt"] for item in stage_rows) + timedelta(hours=12)
        ax.axvspan(start, end, color=STAGE_COLORS[stage], alpha=0.8, zorder=0)
        midpoint = start + (end - start) / 2
        ax.text(
            midpoint,
            111500,
            stage,
            ha="center",
            va="bottom",
            fontsize=10,
            color="#4A5568",
        )

    gift_line, = ax.plot(
        dates,
        gifts,
        color="#2563EB",
        linewidth=2.4,
        marker="o",
        markersize=4.5,
        label="礼物流水",
        zorder=3,
    )
    recharge_line, = ax.plot(
        dates,
        recharges,
        color="#F97316",
        linewidth=2.4,
        marker="s",
        markersize=4.2,
        label="充值",
        zorder=3,
    )

    ax.set_title("活动前后流水和充值变化", fontsize=16, pad=18)
    ax.set_xlabel("日期", fontsize=11)
    ax.set_ylabel("金额", fontsize=11)
    ax.yaxis.set_major_formatter(FuncFormatter(currency_label))
    ax.xaxis.set_major_locator(mdates.DayLocator(interval=2))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%m-%d"))
    plt.setp(ax.get_xticklabels(), rotation=45, ha="right")

    ax.grid(axis="y", linestyle="--", alpha=0.25)
    ax.grid(axis="x", linestyle=":", alpha=0.08)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.set_ylim(35000, 115000)

    legend_items = [
        gift_line,
        recharge_line,
        Patch(facecolor=STAGE_COLORS["宰牲节同比上月"], edgecolor="none", label="宰牲节同比上月"),
        Patch(facecolor=STAGE_COLORS["宰牲节活动前10天"], edgecolor="none", label="宰牲节活动前10天"),
        Patch(facecolor=STAGE_COLORS["宰牲节活动期间"], edgecolor="none", label="宰牲节活动期间"),
    ]
    ax.legend(handles=legend_items, ncol=3, frameon=False, loc="upper left")

    boundary_dates = {
        min(item["dt"] for item in rows if item["stage"] == "宰牲节同比上月"),
        max(item["dt"] for item in rows if item["stage"] == "宰牲节同比上月"),
        min(item["dt"] for item in rows if item["stage"] == "宰牲节活动前10天"),
        max(item["dt"] for item in rows if item["stage"] == "宰牲节活动前10天"),
        min(item["dt"] for item in rows if item["stage"] == "宰牲节活动期间"),
        max(item["dt"] for item in rows if item["stage"] == "宰牲节活动期间"),
    }
    gift_peak_idx = max(range(len(gifts)), key=lambda i: gifts[i])
    recharge_peak_idx = max(range(len(recharges)), key=lambda i: recharges[i])

    label_indices = {gift_peak_idx, recharge_peak_idx, len(rows) - 1}
    label_indices.update(i for i, item in enumerate(rows) if item["dt"] in boundary_dates)

    for i in sorted(label_indices):
        annotate_point(ax, dates[i], gifts[i], "#2563EB", 10)
        annotate_point(ax, dates[i], recharges[i], "#F97316", -12)

    fig.tight_layout()
    output_path = Path("gift_recharge_stage_chart.png")
    fig.savefig(output_path, bbox_inches="tight")
    print(output_path.resolve())


if __name__ == "__main__":
    main()
