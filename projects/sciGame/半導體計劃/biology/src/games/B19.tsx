import { Camera } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Stat,
  Row,
  Confirm,
  useGame,
  usePlay,
  Chip,
  Arrow,
  Notebook,
  Inventory,
} from './core'
import { range, unique, addOrRemove } from '../lib/math'

import { balance, stopover } from '../model/seasons'
const windows = ['古環境', '百年紀錄', '單日天氣'],
  layers = ['化石', '植被', '棲地', '氣候']
const files = [
  [
    '幾層海生化石，中間有缺口。',
    '較新的岩層留有植物印痕。',
    '從海洋沉積到陸地環境，有地層線索。',
    '只能粗略推估，無法讀出特定一天。',
  ],
  [
    '沒有逐年的化石資料。',
    '同一觀察區的樹線記錄向上移。',
    '幾處高海拔冷涼棲地範圍縮小。',
    '臺灣 1911～2020 年，年平均氣溫上升約 1.6°C。',
  ],
  ['化石無法顯示今日天氣。', '樹葉午後被雨打濕。', '水窪暫時變大。', '早上 20°C，午後雷雨降到 18°C。'],
]
function Album() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({
      zone: 0,
      tiles: [] as number[],
      kept: [] as number[],
      day: false,
      thermo: false,
      gas: 0,
      heat: 0,
      baseline: false,
      observed: false,
    })
  const energy = balance(s.gas, s.heat),
    target = 2 + (seed % 3)
  function save() {
    if (s.zone === 2) {
      if (!s.tiles.includes(3)) return say('打開氣溫圖層，看看一天裡發生了什麼事。')
      set({ ...s, day: true, thermo: s.kept.length === 2 })
      return say('一天變涼，不代表百年趨勢改變。已另存為天氣紀錄。', 'ok')
    }
    if (s.zone === 0 && (!s.tiles.includes(0) || !s.tiles.includes(2)))
      return say('古環境這頁把化石和棲地疊起來。')
    if (s.zone === 1 && (!s.tiles.includes(1) || !s.tiles.includes(3)))
      return say('百年這頁把植被和氣候資料放在一起。')
    const kept = unique([...s.kept, s.zone])
    set({ ...s, kept, thermo: kept.length === 2 && s.day })
    say(
      kept.length === 2
        ? s.day
          ? '三個尺度都收好了。現在看能量怎麼進出。'
          : '還缺一天裡的溫度變化。'
        : '一頁收好了，再找另一個尺度。',
      'ok',
    )
  }
  function record() {
    if (!s.baseline) {
      set({ ...s, baseline: true })
      return say('參考收支拍好了。太陽輸入不變，調整溫室氣體的相對增量。')
    }
    if (!s.observed) {
      if (s.gas !== target) return say('先把溫室氣體增加到任務指定的 ' + target + ' 格。')
      set({ ...s, observed: true })
      return say('向外的紅外線減少，暫時有能量留下。提高溫度回應，看看收支怎麼變。')
    }
    if (energy.net !== 0)
      return say(energy.net > 0 ? '仍有剩餘能量。再提高溫度回應。' : '向外比吸收多了，稍微退一點。', 'miss')
    win('在較高的溫度回應下，向外的能量和吸收量又相等了。單日降溫和長期升溫可以同時成立。')
  }
  return (
    <Quest
      title={
        s.thermo
          ? '拍下原始平衡。只增加溫室氣體 ' + target + ' 格再拍，最後調整升溫回應，找到新的平衡。'
          : '相機只能疊兩層。用化石重建古棲地，找出百年樹線和氣候的變化，再拍一天的氣溫來比對。'
      }
      theme="sky"
      foot={
        <>
          臺灣溫度趨勢據
          <a
            href="https://tccip.ncdr.nat.gov.tw/upload/data_document/20210810135326.pdf#page=3"
            target="_blank"
            rel="noreferrer"
          >
            國家災害防救科技中心 2021 年更新報告
          </a>
          。其他地層、樹線及天氣均為獨立模擬，並未證明彼此因果。收支模型在大氣頂端計算，相對份數與格數沒有預測用途。
        </>
      }
    >
      <Board>
        {s.thermo ? (
          <Scene label="地球頂端短波輸入和長波輸出" h={377} color="#223f57">
            <circle cx="72" cy="64" r="33" fill="#ffd875" />
            {range(15).map((i) => (
              <circle key={i} cx={(i * 91) % 640} cy={(i * 41) % 120} r="2.3" fill="#feefb5" />
            ))}
            <circle cx="329" cy="611" r="403" fill="#4b99ad" stroke="#8ac3d4" strokeWidth={10 + s.gas * 7} />
            <path
              d="M65 341L103 284L186 242L242 252L326 221L409 229L475 290L420 354L254 308L192 374Z"
              fill="#78ad69"
            />
            <Arrow x={125} y={69} toX={202} toY={237} width={12} color="#ffd977" />
            <Arrow x={202} y={201} toX={280} toY={62} width={5} color="#ffebac" />
            <Arrow
              x={461}
              y={224}
              toX={461}
              toY={55}
              color="#ff9871"
              width={Math.max(5, energy.output * 0.17)}
            />
            <text x="147" y="38" fontSize="20" fill="#fffced">
              日光 100
            </text>
            <text x="276" y="42" fontSize="20" textAnchor="middle" fill="#fffced">
              反射 30
            </text>
            <text x="508" y="36" fontSize="21" textAnchor="middle" fill="#fffced">
              向外紅外線 {energy.output}
            </text>
            <Chip x={337} y={159} w={168} label={'吸收 ' + energy.absorbed} />
            <Chip
              x={326}
              y={313}
              w={231}
              h={67}
              size={24}
              color="#2d6359"
              label={'淨收支 ' + (energy.net > 0 ? '+' : '') + energy.net}
            />
          </Scene>
        ) : (
          <>
            <Scene label="時間尺度相簿" h={245} color="#d4ecee">
              {s.zone === 0 ? (
                <>
                  {range(4).map((i) => (
                    <rect
                      key={i}
                      y={36 + i * 50}
                      height="49"
                      width="660"
                      fill={['#cbbb93', '#ceb185', '#ab8357', '#a07c61'][i]}
                    />
                  ))}
                  {s.tiles.includes(0) &&
                    range(8).map((i) => (
                      <path
                        key={i}
                        transform={'translate(' + (43 + i * 82) + ' ' + (i % 2 ? 211 : 166) + ')'}
                        d="M-21-12Q-3-25 24-8Q20 10 0 21Q-19 16-21-12M0 19V-19M0 19L15-13M0 19L-15-10"
                        stroke="#655642"
                        strokeWidth="3"
                        fill="#f5dcb0"
                      />
                    ))}
                  {s.tiles.includes(2) && (
                    <>
                      <Chip label="陸地紀錄" x={117} y={63} w={173} />
                      <Chip label="海洋沉積" x={519} y={184} w={173} />
                    </>
                  )}
                </>
              ) : (
                <>
                  <path d="M0 221L163 84L244 134L387 30L551 141L608 117L660 194V246H0" fill="#8eb087" />
                  <path d="M314 83L387 30L459 89L382 71Z" fill="#f9f6e7" />
                  {s.tiles.includes(1) &&
                    range(12).map((i) => (
                      <path
                        d="M-20 20L0-28L20 20Z"
                        key={i}
                        transform={
                          'translate(' + (46 + i * 49) + ' ' + (204 - Math.sin((i / 11) * 3.14) * 85) + ')'
                        }
                        fill="#3e7751"
                      />
                    ))}
                  {s.tiles.includes(3) && (
                    <Chip
                      x={337}
                      y={193}
                      w={388}
                      label={s.zone === 1 ? '1911–2020　約 +1.6°C' : '同一天　20°C → 18°C'}
                    />
                  )}
                </>
              )}
            </Scene>
            {s.tiles.map((i) => (
              <div className="brief" key={i}>
                <b>{s.zone === 2 && i === 3 ? '氣溫' : layers[i]}</b>　{files[s.zone][i]}
              </div>
            ))}
          </>
        )}
      </Board>
      <Panel>
        {s.thermo ? (
          <>
            <Row>
              <Stat name="吸收" value="70" />
              <Stat name="向外" value={energy.output} />
            </Row>
            <Slide
              name="溫室氣體增量"
              max={4}
              disabled={!s.baseline || s.observed}
              value={s.gas}
              onChange={(gas) => set({ ...s, gas })}
            />
            <Slide
              name="升溫回應"
              max={16}
              disabled={!s.observed}
              value={s.heat}
              onChange={(heat) => set({ ...s, heat })}
            />
            <Btn kind="main" onClick={record}>
              <Camera size={18} />
              {!s.baseline ? '拍下參考值' : !s.observed ? '記下變化' : '比對新平衡'}
            </Btn>
          </>
        ) : (
          <>
            <Choices items={windows} value={s.zone} onChange={(zone) => set({ ...s, zone, tiles: [] })} />
            <Inventory
              items={s.zone === 2 ? [...layers.slice(0, 3), '氣溫'] : layers}
              value={s.tiles}
              onChange={(i) => set({ ...s, tiles: addOrRemove(s.tiles, i).slice(-2) })}
            />
            <Row>
              <Stat name="長期資料" value={s.kept.length + ' / 2'} />
              <Stat name="單日紀錄" value={s.day ? '20 → 18°C' : '待拍'} />
            </Row>
            <Btn kind="main" onClick={save}>
              <Camera size={18} />
              收進相簿
            </Btn>
          </>
        )}
      </Panel>
    </Quest>
  )
}
function Bird() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ site: 0, start: 7, known: false, old: 0, oldSite: 0 })
  const { records, first, ok } = stopover(seed, s.site, s.start)
  function submit() {
    if (!s.known) {
      if (!first) return say('第一年要有至少四天同時遇到食物、候鳥和保護時段。', 'miss')
      set({ ...s, known: true, old: s.start, oldSite: s.site })
      say('新年分的調查送來了。食物季可能比鳥群更早改變。', 'ok')
      return
    }
    const limited = records.find((r) => r.available.length < 2)
    if (limited)
      return say(limited.year + ' 年連自然重疊都不到兩天。排班解決不了，試試另一個停棲地。', 'miss')
    if (!ok) return say('至少有一年不到兩天。移動保護期，讓黃底蓋到更多空心點。', 'miss')
    win('三年都有補給窗口。食物高峰和抵達日期改變的幅度不一定相同。')
  }
  return (
    <Quest
      title={
        s.known
          ? '只有一個地點、同一段六天。重新排班，讓三個年份各有至少兩天能吃到東西。'
          : '選一地保護六天。先讓第一年的鳥至少吃到四天，才打開另外兩年的紀錄。'
      }
      theme="sky"
      foot="2021～2023 都是虛構年例，橫軸為各年春季起算的日序。每年模擬五天食物盛期、五天停留。用於觀察物候改變可能造成的時間差，不作實際遷徙預報。"
    >
      <Board>
        <Scene label="鳥、食物及保護時段的重疊日數" h={377} color="#dbece8">
          <rect x={115 + (s.start - 1) * 21} width="126" height="376" fill="#ffdc67" opacity=".63" />
          {range(25).map((j) => (
            <g key={j}>
              <path d={'M' + (115 + j * 21) + ' 38v332'} stroke="#fffdf3" strokeWidth="1.5" />
              {j % 3 === 0 && (
                <text x={125 + j * 21} y="29" textAnchor="middle" fontSize="17">
                  {j + 1}
                </text>
              )}
            </g>
          ))}
          {records.map((rec, i) => (
            <g key={i} transform={'translate(0 ' + (43 + i * 110) + ')'}>
              <text x="55" y="37" textAnchor="middle" fontSize="19">
                {rec.year}
              </text>
              {s.known || i === 0 ? (
                <>
                  <text x="55" y="72" fontSize="20" textAnchor="middle">
                    {rec.meals.length} 天
                  </text>
                  <rect x={115 + (rec.peak - 3) * 21} y="6" width="105" height="30" rx="10" fill="#56843f" />
                  <rect
                    x={115 + (rec.arrival - 3) * 21}
                    y="43"
                    width="105"
                    height="31"
                    rx="10"
                    fill="#3b70a3"
                  />
                  <text x={125 + (rec.peak - 1) * 21} y="28" textAnchor="middle" fill="#fff" fontSize="18">
                    食物
                  </text>
                  <path
                    d="M-25 5Q-12-7 0 6Q10-9 26 5"
                    transform={'translate(' + (125 + (rec.arrival - 1) * 21) + ' 57)'}
                    fill="none"
                    stroke="#fff"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {rec.available.map((n) => (
                    <circle
                      key={'day' + n}
                      cx={125 + (n - 1) * 21}
                      cy="89"
                      r="7.5"
                      stroke="#815635"
                      strokeWidth="2"
                      fill="#fff5d3"
                    />
                  ))}
                  {rec.meals.map((n) => (
                    <circle key={n} cx={125 + (n - 1) * 21} cy="89" r="7.5" fill="#c8642d" />
                  ))}
                </>
              ) : (
                <text x="330" y="50" fontSize="20" textAnchor="middle">
                  紀錄尚未公開
                </text>
              )}
            </g>
          ))}
        </Scene>
        <div className="caption">
          黃底為保護期，空心點為鳥與食物重疊的日子，保護期內填橘色　
          {s.known
            ? '錯過 ' + records.map((r) => r.missed).join('、') + ' 天'
            : '錯過 ' + records[0].missed + ' 天'}
        </div>
      </Board>
      <Panel>
        <Choices items={['河口', '山麓']} value={s.site} onChange={(site) => set({ ...s, site })} />
        <Slide
          name="起始日"
          min={1}
          max={19}
          value={s.start}
          display={'第 ' + s.start + '～' + (s.start + 5) + ' 天'}
          onChange={(start) => set({ ...s, start })}
        />
        {s.known && (
          <Notebook title="第一案">
            {s.oldSite ? '山麓' : '河口'}，第 {s.old} 到 {s.old + 5} 天。新資料加入後可換地點和日期。
          </Notebook>
        )}
        <Confirm onClick={submit}>{s.known ? '確定保護期' : '打開另外兩年'}</Confirm>
      </Panel>
    </Quest>
  )
}
export default function B19() {
  const { a } = useGame()
  return a === 'a' ? <Album /> : <Bird />
}
