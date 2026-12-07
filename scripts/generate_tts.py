import asyncio
import json
import re
from pathlib import Path
import edge_tts

# Calmer, teacher-like magnetic storyteller pace (~245 chars/min)
VOICE = "zh-CN-YunjianNeural"
RATE = "+4%"
PITCH = "-2Hz"

SCENES = [
    {
        "id": "scene1",
        "title": "第1幕：悬念开场",
        "pad_before": 0.15,
        "pad_after": 0.25,
        "text": "只复习了一周就去考公，考完赶车竟然跑得比高德导航还快半小时；防丢挂件莫名扯断，又偏偏在凌晨十二点半找了回来。你信吗？这些看似毫不相干的小事，拆开六爻排盘一看，每一步都像提前写好的剧本。今天我们就一幕一幕，把这条逻辑链亲手拼起来。",
    },
    {
        "id": "scene2",
        "title": "第2幕：认清主角与强弱",
        "pad_before": 0.15,
        "pad_after": 0.25,
        "text": "不用懂复杂术语，看懂这卦只需盯住三个主角。三爻酉金代表她本人——为什么她偏弱？因为五行里金去生水，会消耗自身元气；眼下正是亥月，水势正旺、猛泄金气，加上只复习一周，底气自然偏弱。再看二爻亥水，代表试卷成绩——赶上亥月主场，同气相助、旺到极点，说明卷面底子稳得很。那谁能救偏弱的酉金呢？看初爻丑土，五行里土生金，是全场唯一在动的保底助力！但你看上面日空写着子丑空——它偏偏落进了旬空，意思就是：牌在手里，此刻却悬在半空，还没兑现。",
    },
    {
        "id": "scene3",
        "title": "第3幕：前辈真传怎么进卷子？",
        "pad_before": 0.15,
        "pad_after": 0.25,
        "text": "底气偏弱，考前一周怎么抢分？看卦名：本卦恒代表朋友长年累月的积累，变卦大壮就是她一周猛冲。更绝的是，什么叫伏神？就是藏在后台的暗线——在代表试卷的亥水下面，正好藏着代表朋友的寅木。六爻里寅和亥叫寅亥相合，就像钥匙严丝合缝插进锁孔，而且当天恰好还是示例日！这就说明，前辈压箱底的干货，精准合进了她的考卷里。",
    },
    {
        "id": "scene4",
        "title": "第4幕：赶车跑赢高德半小时",
        "pad_before": 0.15,
        "pad_after": 0.25,
        "text": "第二条对应：考完赶车，她跑得比高德导航还快半小时。这又是为什么？看顶部神煞，代表奔跑与速度的驿马星，正好是申金；而当天是寅日，地支里寅和申正对着撞，叫寅申相冲！驿马逢冲必然狂奔，再加上变卦大壮气势极猛，直接映射出她在考场上做题节奏极快，丝毫没卡壳。",
    },
    {
        "id": "scene5",
        "title": "第5幕：考场没钟与手表外挂",
        "pad_before": 0.15,
        "pad_after": 0.25,
        "text": "第三条更巧：考场当天竟然没有钟！卦里第五爻代表考场秩序和竞争对手，头上顶着代表突发意外的白虎，它又是申金，被当天寅日当头撞成日破——节奏直接被撞乱了。别人手忙脚乱，她呢？朋友提前提醒带了手表。记住，圆形金属正好属金，直接给偏弱的主角酉金，及时补上了一口防慌的金气！",
    },
    {
        "id": "scene6",
        "title": "第6幕：挂件扯断，保底分悬了？",
        "pad_before": 0.15,
        "pad_after": 0.25,
        "text": "但第四个外应让人心里一紧：防丢大挂件莫名被暴力扯断，怎么也找不到，好在U盘本体还在。注意看变卦写着六冲——意思就是整盘能量剧烈碰撞，容易把东西冲散。U盘装着干货，对应极旺的父母亥水，根本冲不散，说明绝对没考砸；可防丢挂件对应正在旬空的丑土，遇上六冲，最怕她冲得太猛，把保底的细节分给冲丢了。",
    },
    {
        "id": "scene7",
        "title": "第7幕：凌晨12:30子时填实",
        "pad_before": 0.15,
        "pad_after": 0.25,
        "text": "问题来了：悬在半空的保底分，到底有没有捞回来？全片最神的反转就在当晚——她偏偏在凌晨十二点半翻包找到了挂件，还拍了张照！你算算，十二点半是什么时辰？正是子时！你看初爻丑土动了之后变出什么？正是父母甲子！原本子和丑全在旬空里，子时一到，叫出空填实，就像空支票瞬间到账，子又拉住丑，顺着土生金把能量稳稳送进三爻酉金！连拍照发图，都精准应了代表图像的父母爻——保底分，稳稳落回兜里了！",
    },
    {
        "id": "scene8",
        "title": "第8幕：综合定论与提问",
        "pad_before": 0.15,
        "pad_after": 1.20,
        "text": "回头再看这局：示例岗位竞争温和，加上贵人真传、带表稳局、子时填实，有惊无险，进面希望极大。但老师也要提醒一句：笔试能靠大壮猛冲，面试可千万别急，得把本卦那个恒字的稳劲儿拿出来，趁早准备。最后考考你：从寅亥相合到子时填实，哪一步最让你觉得像照着剧本演？",
    },
]

DISPLAY_TEXTS = {
    "scene1": "只复习了一周就去考公，考完赶车竟然跑得比高德导航还快半小时；防丢挂件莫名扯断，又偏偏在凌晨十二点半找了回来。你信吗？这些看似毫不相干的小事，拆开六爻排盘一看，每一步都像提前写好的剧本。今天我们就一幕一幕，把这条逻辑链亲手拼起来。",
    "scene2": "不用懂复杂术语，看懂这卦只需盯住三个主角。三爻「酉金」代表她本人——为什么她偏弱？因为五行里「金去生水」会消耗自身元气；眼下正是「亥月」，水势正旺、猛泄金气，加上只复习一周，底气自然偏弱。再看二爻「亥水」，代表试卷成绩——赶上亥月主场，同气相助、旺到极点，说明卷面底子稳得很。那谁能救偏弱的酉金呢？看初爻「丑土」，五行里「土生金」，是全场唯一在动的保底助力！但你看上面日空写着「子丑空」——它偏偏落进了旬空，意思就是：牌在手里，此刻却悬在半空，还没兑现。",
    "scene3": "底气偏弱，考前一周怎么抢分？看卦名：本卦「恒」代表朋友长年累月的积累，变卦「大壮」就是她一周猛冲。更绝的是，什么叫「伏神」？就是藏在后台的暗线——在代表试卷的亥水下面，正好藏着代表朋友的「寅木」。六爻里寅和亥叫「寅亥相合」，就像钥匙严丝合缝插进锁孔，而且当天恰好还是「示例日」！这就说明，前辈压箱底的干货，精准合进了她的考卷里。",
    "scene4": "第二条对应：考完赶车，她跑得比高德导航还快半小时。这又是为什么？看顶部神煞，代表奔跑与速度的「驿马星」，正好是申金；而当天是寅日，地支里寅和申正对着撞，叫「寅申相冲」！驿马逢冲必然狂奔，再加上变卦「大壮」气势极猛，直接映射出她在考场上做题节奏极快，丝毫没卡壳。",
    "scene5": "第三条更巧：考场当天竟然没有钟！卦里第五爻代表考场秩序和竞争对手，头上顶着代表突发意外的「白虎」，它又是申金，被当天寅日当头撞成「日破」——节奏直接被撞乱了。别人手忙脚乱，她呢？朋友提前提醒带了手表。记住，圆形金属正好属金，直接给偏弱的主角「酉金」，及时补上了一口防慌的金气！",
    "scene6": "但第四个外应让人心里一紧：防丢大挂件莫名被暴力扯断，怎么也找不到，好在U盘本体还在。注意看变卦写着「六冲」——意思就是整盘能量剧烈碰撞，容易把东西冲散。U盘装着干货，对应极旺的「父母亥水」，根本冲不散，说明绝对没考砸；可防丢挂件对应正在旬空的「丑土」，遇上六冲，最怕她冲得太猛，把保底的细节分给冲丢了。",
    "scene7": "问题来了：悬在半空的保底分，到底有没有捞回来？全片最神的反转就在当晚——她偏偏在凌晨十二点半翻包找到了挂件，还拍了张照！你算算，十二点半是什么时辰？正是「子时」！你看初爻「丑土」动了之后变出什么？正是「父母甲子」！原本子和丑全在旬空里，子时一到，叫「出空填实」，就像空支票瞬间到账，子又拉住丑，顺着「土生金」把能量稳稳送进三爻「酉金」！连拍照发图，都精准应了代表图像的「父母爻」——保底分，稳稳落回兜里了！",
    "scene8": "回头再看这局：示例岗位竞争温和，加上贵人真传、带表稳局、子时填实，有惊无险，进面希望极大。但老师也要提醒一句：笔试能靠「大壮」猛冲，面试可千万别急，得把本卦那个「恒」字的稳劲儿拿出来，趁早准备。最后考考你：从寅亥相合到子时填实，哪一步最让你觉得像照着剧本演？",
}


def split_into_subtitle_chunks(display_text: str, max_chars: int = 28) -> list[str]:
    # Never split inside a double em-dash '——'
    parts = re.split(r"(?<=[，。！？；：])|(?<=——)", display_text)
    parts = [p for p in parts if p]
    chunks: list[str] = []
    cur = ""
    for p in parts:
        if cur and len(cur) + len(p) > max_chars:
            chunks.append(cur)
            cur = p
        else:
            cur += p
    if cur:
        chunks.append(cur)
    final_chunks: list[str] = []
    for c in chunks:
        if len(c) <= max_chars + 4:
            final_chunks.append(c)
        else:
            mid = len(c) // 2
            final_chunks.append(c[:mid])
            final_chunks.append(c[mid:])
    return final_chunks


async def synthesize_scene(scene: dict, out_dir: Path) -> dict:
    audio_path = out_dir / f"{scene['id']}.mp3"
    comm = edge_tts.Communicate(
        scene["text"],
        voice=VOICE,
        rate=RATE,
        pitch=PITCH,
        boundary="WordBoundary",
    )
    boundaries = []
    with open(audio_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                boundaries.append(
                    {
                        "type": chunk["type"],
                        "offset_sec": chunk["offset"] / 10_000_000,
                        "duration_sec": chunk["duration"] / 10_000_000,
                        "text": chunk["text"],
                    }
                )

    from pydub import AudioSegment

    seg = AudioSegment.from_file(audio_path)
    audio_dur = len(seg) / 1000.0

    display_text = DISPLAY_TEXTS[scene["id"]]
    chunks = split_into_subtitle_chunks(display_text, max_chars=28)

    if boundaries:
        first_start = boundaries[0]["offset_sec"]
        last_end = max(b["offset_sec"] + b["duration_sec"] for b in boundaries)
        spoken_start = max(0.0, first_start)
        spoken_end = min(audio_dur, last_end + 0.12)
    else:
        spoken_start = 0.05
        spoken_end = audio_dur - 0.05

    spoken_span = max(0.5, spoken_end - spoken_start)
    weights = []
    for c in chunks:
        alnum = len(re.sub(r"[，。！？；：、「」『』\s—]", "", c))
        punct = len(c) - alnum
        weights.append(max(1.0, alnum + punct * 0.5))
    total_w = sum(weights)

    subtitles = []
    t_cursor = spoken_start
    for c, w in zip(chunks, weights):
        dur = spoken_span * (w / total_w)
        subtitles.append(
            {
                "text": c,
                "startOffsetSec": round(scene["pad_before"] + t_cursor, 3),
                "endOffsetSec": round(scene["pad_before"] + t_cursor + dur, 3),
            }
        )
        t_cursor += dur

    total_scene_dur = scene["pad_before"] + audio_dur + scene["pad_after"]
    return {
        "id": scene["id"],
        "title": scene["title"],
        "audioFile": f"audio/{scene['id']}.mp3",
        "padBeforeSec": scene["pad_before"],
        "audioDurationSec": round(audio_dur, 3),
        "padAfterSec": scene["pad_after"],
        "durationSec": round(total_scene_dur, 3),
        "subtitles": subtitles,
        "boundariesCount": len(boundaries),
    }


async def main():
    root = Path(__file__).resolve().parent.parent
    audio_dir = root / "public" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    results = []
    cur_sec = 0.0
    for sc in SCENES:
        info = await synthesize_scene(sc, audio_dir)
        info["startSec"] = round(cur_sec, 3)
        cur_sec += info["durationSec"]
        results.append(info)
        print(
            f"{info['id']}: audio={info['audioDurationSec']:.2f}s, "
            f"scene={info['durationSec']:.2f}s, "
            f"cum={cur_sec:.2f}s, subs={len(info['subtitles'])}"
        )

    manifest = {
        "fps": 30,
        "totalDurationSec": round(cur_sec, 3),
        "scenes": results,
    }
    manifest_path = root / "src" / "generated_timeline.json"
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Total video duration: {cur_sec:.2f}s -> saved {manifest_path}")


if __name__ == "__main__":
    asyncio.run(main())
