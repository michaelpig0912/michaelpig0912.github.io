import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Confirm,
  Trail,
  useGame,
  usePlay,
  useTick,
  Chip,
  Notebook,
  Inventory,
} from './core'
import { FishArt } from './wildlife'
import { range, round, shuffle, addOrRemove } from '../lib/math'

import { fishery } from '../model/fishery'
const colors = ['#146c60', '#ae5126', '#47589d'],
  names = ['繁殖群', '五年漁獲', '海鳥']
function Sea() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({
      phase: 0,
      quota: 35,
      rest: false,
      cover: 0,
      y: 0,
      on: false,
      old: [] as number[],
      best: [] as number[],
    })
  const low = (seed + s.phase) % 2 === 0,
    r = fishery(low, s.quota, s.rest, s.cover),
    values = r.series.map((line) => line[s.y])
  function next() {
    if (s.y >= 4) {
      const final = r.series.map((a) => a[5])
      set({ ...s, on: false, y: 5, old: final })
      if (!r.feasible) {
        const i = final.findIndex((n, j) => n < r.target[j])
        say(
          [
            '繁殖群剩太少。減少捕撈，或讓更多親魚留下後代。',
            '漁獲不足，社區的收入也需要照顧。',
            '海鳥可吃的魚不夠了，留意捕撈後的數量。',
          ][i],
          'miss',
        )
      } else if (s.phase) win('兩次都守住漁群、海鳥和社區漁獲。起始資源不同，承受得住的捕撈量也不同。')
      else say('三項都守住了。換一片起始資源不同的漁場，再試五年。', 'ok')
    } else set({ ...s, y: s.y + 1 })
  }
  useTick(s.on, 430, next)
  function play() {
    if (s.y === 5 && r.feasible && s.phase === 0) {
      set({ ...s, phase: 1, best: s.old, old: [], y: 0 })
      return
    }
    set({ ...s, y: 0, on: true })
  }
  const points = range(25).map((i) => [52 + (i % 8) * 79 + Math.sin(i) * 13, 120 + Math.floor(i / 8) * 36])
  return (
    <Quest
      title="替兩片漁場各排五年。調整捕撈上限、時段與保護範圍，兼顧五年漁獲、最後的繁殖群和海鳥。"
      theme="ocean"
      foot="情境為虛構漁場，數字皆為相對單位。休漁使當期漁獲減少，並提高本模型中的繁殖補充。此處的參數不代表真實海域、法定配額或達悟族傳統知識。"
    >
      <Board>
        <Scene label="漁場、保護區和追隨魚群的海鳥" color="#cbe8f2" h={259}>
          <circle cx="543" cy="45" r="30" fill="#ffd976" />
          {range(Math.ceil(values[2] / 12)).map((i) => (
            <path
              key={i}
              d="M-23 2Q-12-13 0 3Q11-14 24 0"
              fill="none"
              stroke="#3c5966"
              strokeWidth="4"
              strokeLinecap="round"
              transform={'translate(' + (64 + i * 73) + ' ' + (34 + (i % 2) * 18) + ')'}
            />
          ))}
          <path d="M0 78Q103 59 208 78T424 78T660 78V265H0Z" fill="#6cbbc7" />
          <rect
            x={660 - s.cover * 66}
            y="78"
            width={s.cover * 66}
            height="181"
            fill="#8ee19a"
            opacity=".65"
          />
          {range(s.cover).map((i) => (
            <g key={i} transform={'translate(' + (624 - i * 66) + ' 79)'}>
              <path d="M0 0V152" stroke="#fef8ee" strokeWidth="2.8" strokeDasharray="5 7" />
              <circle r="10" fill="#ffac51" />
            </g>
          ))}
          {points.slice(0, round(values[0] / 4)).map(([x, y], i) => (
            <FishArt x={x + Math.sin(s.y + i) * 15} y={y} key={i} k={0.96} flip={i % 2 === 0} />
          ))}
          <g transform="translate(158 64)">
            <rect x="-31" y="-22" width="58" height="30" fill="#f6faf6" stroke="#355677" strokeWidth="3" />
            <path d="M-73 1H74L47 28H-53Z" fill="#f29056" stroke="#765645" strokeWidth="4" />
          </g>
        </Scene>
        <Trail
          lines={r.series.map((line, i) => ({
            values: line.slice(0, s.y + 1),
            label: names[i],
            color: colors[i],
          }))}
          xMax={5}
          max={Math.max(100, ...r.series[1].slice(0, s.y + 1))}
          xLabel="經過年數"
          h={157}
        />
      </Board>
      <Panel>
        <Notebook title={(low ? '資源較少' : '資源較多') + ' · 第 ' + s.y + ' 年 · 本年收 ' + r.take[s.y]}>
          五年目標　{names.map((v, i) => v + ' ≥ ' + r.target[i]).join('　')}
        </Notebook>
        <Slide
          name="捕撈上限"
          min={5}
          max={35}
          value={s.quota}
          step={5}
          disabled={s.on}
          onChange={(quota) => set({ ...s, quota, y: 0 })}
        />
        <Slide
          name="保護範圍"
          min={0}
          max={4}
          value={s.cover}
          display={s.cover * 10 + '%'}
          disabled={s.on}
          onChange={(cover) => set({ ...s, cover, y: 0 })}
        />
        <Choices
          items={['全年開放', '繁殖期休漁']}
          value={Number(s.rest)}
          disabled={s.on ? [0, 1] : []}
          onChange={(v) => set({ ...s, rest: !!v, y: 0 })}
        />
        {!!(s.old.length || s.best.length) && (
          <div className="brief">
            {s.old.length ? '上次結果' : '前一片漁場'}　
            {names.map((n, i) => n + ' ' + (s.old.length ? s.old : s.best)[i]).join('　')}
          </div>
        )}
        <Btn disabled={s.on} kind="main" onClick={play}>
          {s.on ? '推演中' : !s.phase && s.y === 5 && r.feasible ? '換一片漁場' : '推演五年'}
        </Btn>
      </Panel>
    </Quest>
  )
}
const story = [
  {
    tag: '風與浪',
    from: '椰油部落 · 胡根火的經驗',
    page: 208,
    text: '他在受訪時談到，西南風帶來大浪時，當地不適合垂釣。',
  },
  {
    tag: '漁場界線',
    from: '椰油部落 · 胡根火的經驗',
    page: 208,
    text: '他回憶，平時在海上活動有區域界線，飛魚季則有共享漁場的安排。',
  },
  {
    tag: '歲時規範',
    from: '紅頭部落 · 周朝結訪談所在章節',
    page: 209,
    text: '書中從故事、季節和規範談起，記錄生活中的漁事安排，也提到這些關係可能面臨的壓力。',
  },
  {
    tag: '生態提問',
    from: '本展延伸提問',
    page: 0,
    text: '魚群與海況如何一起變動？要留下長期紀錄，才知道不同年份發生了什麼。',
  },
]
const titles = ['兩段地方經驗與一個待查問題', '全島所有時期都採用同一套規則', '這些紀錄已證明魚群永不減少']
function Guide() {
  const { say, win, seed } = useGame(),
    [s, set] = usePlay({ cursor: 0, clips: [] as number[], title: -1, preview: false })
  const c = story[s.cursor],
    order = shuffle(range(3), seed * 887)
  function add() {
    if (s.clips.length === 3 && !s.clips.includes(s.cursor)) return say('只有三格。點已選的段落可抽回。')
    set({ ...s, clips: addOrRemove(s.clips, s.cursor), preview: false })
  }
  function finish() {
    if (!s.clips.includes(2) || !s.clips.includes(3) || s.clips.length < 3)
      return say('保留兩個部落的脈絡，還要一題需要繼續查的問題。')
    if (s.title !== 0) return say('兩個地方的紀錄能推論所有年份和海域嗎？換個標題。', 'miss')
    if (!s.preview) {
      set({ ...s, preview: true })
      return
    }
    win('導覽完成。保留了地方、出處和不同的經驗，也清楚標出待查的問題。')
  }
  return (
    <Quest
      title="挑三段編成自己的蘭嶼導覽。椰油、紅頭各保留一段，再加入生態提問。替導覽取名後預覽。"
      theme="ocean"
      foot={
        <>
          依蘇嘉宏主編《蘭嶼時令：達悟族海洋文化的傳承》摘要改寫，國家海洋研究院 2022 年出版。書中第 208～209
          頁，不作直接引語。出版年並非訪談日期。
          <a
            target="_blank"
            rel="noreferrer"
            href="https://www.namr.gov.tw/ebook/1120324-02/files/basic-html/page239.html"
          >
            開啟原書頁面
          </a>
        </>
      }
    >
      <Board>
        {!s.preview ? (
          <>
            <Scene role="group" label="蘭嶼海洋時令導覽素材" h={268} color="#d8f0ef">
              <circle cx="556" cy="54" r="36" fill="#f9d276" />
              <path d="M0 111Q116 85 215 127T425 130T660 100V270H0Z" fill="#50adbe" />
              <path d="M25 118L134 68L190 83L311 26L414 96L493 119Q233 159 25 118" fill="#6b9f69" />
              {range(4).map((i) => (
                <g
                  key={i}
                  transform={'translate(' + (93 + i * 145) + ' ' + (159 - (i % 2) * 43) + ') rotate(18)'}
                >
                  <FishArt x={0} y={0} k={1.32} color="#7d9fb5" />
                  <path d="M-7-1Q19-46 42-29Q21-4-7-1" fill="#9ed5dd" stroke="#407e8e" strokeWidth="2" />
                </g>
              ))}
              {story.map((v, i) => (
                <Chip
                  key={i}
                  label={(s.clips.includes(i) ? '✓ ' : '') + v.tag}
                  active={s.cursor === i}
                  x={86 + i * 163}
                  y={224}
                  w={151}
                  h={60}
                  size={19}
                  action={() => set({ ...s, cursor: i })}
                />
              ))}
            </Scene>
            <Notebook title={c.from + (c.page ? ' · 第 ' + c.page + ' 頁' : '')}>{c.text}</Notebook>
          </>
        ) : (
          <>
            <div className="board-head">蘭嶼 · 2022 年出版紀錄</div>
            <Notebook title={titles[s.title]}>國家海洋研究院《蘭嶼時令》與本展提問</Notebook>
            {s.clips.map((i) => (
              <Notebook key={i} title={story[i].from + (story[i].page ? ' · p.' + story[i].page : '')}>
                {story[i].text}
              </Notebook>
            ))}
          </>
        )}
      </Board>
      <Panel>
        {s.preview ? (
          <Btn onClick={() => set({ ...s, preview: false })}>回去剪輯</Btn>
        ) : (
          <>
            <Notebook title={'導覽帶 ' + s.clips.length + ' / 3'}>
              {s.clips.map((i) => story[i].tag).join(' → ') || '選一段，加入導覽。'}
            </Notebook>
            <Btn onClick={add} kind="amber">
              {s.clips.includes(s.cursor) ? '抽回這段' : '加入導覽'}
            </Btn>
            <Inventory
              cols={1}
              items={order.map((i) => titles[i])}
              value={order.indexOf(s.title)}
              onChange={(i) => set({ ...s, title: order[i] })}
            />
          </>
        )}
        <Confirm onClick={finish}>{s.preview ? '完成導覽' : '預覽導覽'}</Confirm>
      </Panel>
    </Quest>
  )
}
export default function B17() {
  const { a } = useGame()
  return a === 'a' ? <Sea /> : <Guide />
}
