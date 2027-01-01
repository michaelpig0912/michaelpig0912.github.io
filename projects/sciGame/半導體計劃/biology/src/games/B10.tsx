import { useId } from 'react'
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
  Trail,
  useGame,
  usePlay,
  useTick,
  Chip,
  Arrow,
  Notebook,
  Inventory,
} from './core'
import { range, shuffle, unique, addOrRemove } from '../lib/math'

import photos from '../content/photos.json'
import paramecium from '../content/paramecium.jpg'
import spirogyra from '../content/spirogyra.jpg'
import yeast from '../content/yeast.jpg'
import bacillus from '../content/bacillus.jpg'
const slides:Record<string,string> = { paramecium, spirogyra, yeast, bacillus }
const people = ['草履蟲', '水綿', '酵母', '細菌']
const zoom = [100, 400, 1000]
const info = [
  ['全身有很多纖毛。', '單細胞，有細胞核，靠纖毛運動。', '長約 200 μm'],
  ['一束綠色細絲。', '細胞相連成絲，這種綠藻有螺旋帶狀葉綠體。', '絲寬約 50 μm'],
  ['橢圓顆粒，旁邊有小芽。', '有細胞核、細胞壁，這個單細胞真菌正在出芽。', '長約 6 μm'],
  ['成群小短桿。', '沒有由核膜包住的細胞核。這是原核生物的例子。', '長約 3 μm'],
]
function Micro({
  n,
  x = 0,
  y = 0,
  k = 1,
  detail = false,
}: {
  n: number
  x?: number
  y?: number
  k?: number
  detail?: boolean
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'} strokeWidth="3">
      {n === 0 ? (
        <g stroke="#6a6038" fill="#ffe699">
          {range(58).map((i) => {
            const a = (2 * Math.PI * i) / 58
            return (
              <path
                key={i}
                d={
                  'M' +
                  Math.cos(a) * 111 +
                  ' ' +
                  Math.sin(a) * 48 +
                  'l' +
                  Math.cos(a + 0.25) * 16 +
                  ' ' +
                  Math.sin(a + 0.25) * 14
                }
                strokeWidth="1.8"
              />
            )
          })}
          <path d="M-114 0Q-110-74 72-42Q155-19 82 33Q30 74-13 26L-1 17Q-77 73-114 0Z" />
          {detail && (
            <>
              <ellipse cx="-25" cy="-7" rx="28" ry="19" fill="#ae89cd" />
              {[74, -78].map((p) => (
                <circle key={p} cx={p} r="14" fill="#bde4e1" />
              ))}
            </>
          )}
        </g>
      ) : n === 1 ? (
        <g stroke="#306a49" fill="#e6fac4">
          {range(3).map((i) => (
            <g key={i} transform={'translate(' + (i - 1) * 95 + ' 0)'}>
              <rect x="-48" y="-39" width="96" height="78" rx="6" />
              <path
                d="M-41 30Q-18 34-18 0T-1-31Q14-32 14 0T39 30"
                fill="none"
                stroke="#68ad41"
                strokeWidth="14"
                strokeLinecap="round"
              />
              {detail && <circle r="14" fill="#bc8ac4" />}
            </g>
          ))}
        </g>
      ) : n === 2 ? (
        <g stroke="#76512b" fill="#f0b85e">
          <ellipse cx="-23" rx="64" ry="52" />
          <circle cx="56" cy="-35" r="34" />
          {detail && (
            <>
              <ellipse cx="-23" rx="54" ry="42" fill="#ffefc2" />
              <circle cx="-43" cy="5" r="17" fill="#9779cc" />
            </>
          )}
        </g>
      ) : (
        <g stroke="#5e5184" fill="#ccb5eb">
          <rect x="-91" y="-36" width="182" height="72" rx="36" />
          {detail && (
            <>
              <path
                d="M-55 0Q-55-30-28 6T4-4Q29-32 22 7T57 1Q40-15-20 0T-55 0"
                fill="none"
                stroke="#555296"
                strokeWidth="5"
              />
              {range(9).map((i) => (
                <circle key={i} r="2" cx={i * 15 - 61} cy={i % 2 ? 24 : -23} />
              ))}
            </>
          )}
        </g>
      )}
    </g>
  )
}
function Film() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      t: 0,
      mode: 0,
      z: 0,
      offset: 0,
      n: 0,
      looks: [] as number[],
      guess: -1,
      album: [] as number[],
      freeze: false,
    })
  const target = shuffle(range(4), seed * 391)[s.n],
    bio = info[target],
    photo = photos[target]
  useTick(!s.freeze && s.mode === 0 && s.t < 120, 160, () => set({ ...s, t: s.t + 1 }))
  const minZoom = [0, 1, 1, 2][target],
    clear = s.z >= minZoom
  function view(mode: number) {
    set({ ...s, mode, looks: unique([...s.looks, mode]) })
  }
  function snap() {
    if (!s.looks.includes(1) || !s.looks.includes(2) || !clear)
      return say('先在動態視野調好倍率，再比對照片和構造模型。')
    if (s.guess !== target) return say('標籤和形狀、構造不合。別直接比較四張照片上的大小。', 'miss')
    const album = [...s.album, target]
    if (album.length === 4) {
      set({ ...s, album, freeze: true })
      win('四個攤主都找到了！照片留下外形，細胞內的細節由構造模型補充。')
    } else {
      set({ ...s, n: s.n + 1, mode: 0, z: 0, t: 0, offset: 0, looks: [], guess: -1, album, freeze: false })
      say(people[target] + ' 已入鏡。下一位來了！', 'ok')
    }
  }
  const um = zoom[s.z] * 0.0071,
    scale = [200 / 225, 50 / 78, 6 / 128, 3 / 182][target] * um
  const clip = useId().replace(/:/g, ''),
    bar = [100, 25, 10][s.z]
  return (
    <Quest
      title="巡過四個攤位。調倍率看輪廓，比對一張標本照片和一個模型，替這一格底片掛上名字。"
      theme="ocean"
      foot="動畫為分開的模擬視野，標示的是示例大小。標本影像的視野、比例和來源不同。酵母用掃描式電子顯微影像。構造模型幫忙說明照片裡看不清楚的細節。"
    >
      <Board>
        <div className="board-head">
          第 {s.n + 1} 攤
          <span>
            {
              [
                '動態示意 · ' + zoom[s.z] + '×',
                target === 2 ? '電子顯微照片' : '光學顯微照片',
                '構造模型 · 非等比例',
              ][s.mode]
            }
          </span>
        </div>
        {s.mode === 1 ? (
          <div className="micro-photo">
            <img src={slides[photo.name]} alt={'第 ' + (s.n + 1) + ' 份標本。' + bio[0]} />
            <div className="photo-credit">
              {photo.by} ·{' '}
              <a href={photo.url} target="_blank" rel="noreferrer">
                Wikimedia Commons 原圖
              </a>{' '}
              ·{' '}
              <a href={photo.ref} target="_blank" rel="noreferrer">
                {photo.license}
              </a>
            </div>
          </div>
        ) : (
          <Scene h={319} label={s.mode ? bio[1] : '動態視野，可調整倍率與停格'} color="#d9f2ec">
            {s.mode === 0 ? (
              <>
                <circle cx="330" cy="150" r="142" fill="#fbfbee" stroke="#548287" strokeWidth="7" />
                {range(29).map((i) => (
                  <circle
                    key={i}
                    cx={330 + Math.cos(i * 4.8) * (74 + i * 2)}
                    cy={150 + Math.sin(i * 4.8) * (74 + i * 2)}
                    r={(i % 4) + 1}
                    fill="#94b4a8"
                    opacity=".48"
                  />
                ))}
                <defs>
                  <clipPath id={clip}>
                    <circle cx="330" cy="150" r="139" />
                  </clipPath>
                </defs>
                <g clipPath={'url(#' + clip + ')'}>
                  <g
                    transform={
                      'translate(' +
                      (330 + Math.sin(s.t / 9) * 29 + s.offset * scale) +
                      ' ' +
                      (150 + Math.cos(s.t / 6) * 23) +
                      ') rotate(' +
                      Math.sin(s.t * 0.09) * 12 +
                      ')'
                    }
                  >
                    <Micro n={target} k={scale} />
                  </g>
                </g>
                <path d={'M505 241v12m0-6h' + bar * um + 'm0 6v-12'} stroke="#275645" strokeWidth="4" />
                <text fontSize="20" x="541" y="278" textAnchor="middle">
                  {bar} μm
                </text>
                <Chip x={118} y={268} w={207} label={clear ? bio[2] : '再提高倍率'} size={19} />
              </>
            ) : (
              <>
                <Micro x={330} y={135} n={target} detail k={1.85} />
                <text textAnchor="middle" fontSize="21" x="330" y="290">
                  {bio[1]}
                </text>
              </>
            )}
          </Scene>
        )}
        <div className="caption">
          底片　
          {range(4)
            .map((i) => (s.album[i] !== undefined ? people[s.album[i]] : '□'))
            .join('　')}
        </div>
      </Board>
      <Panel>
        <Choices
          items={['動態視野', '標本照片', '構造模型'].map(
            (t, i) => t + ((i === 0 ? clear : s.looks.includes(i)) ? ' ✓' : ''),
          )}
          value={s.mode}
          onChange={view}
        />
        {s.mode === 0 ? (
          <>
            <Row>
              <Choices items={zoom.map((z) => z + '×')} value={s.z} onChange={(z) => set({ ...s, z })} />
              <Btn onClick={() => set({ ...s, freeze: !s.freeze, t: s.t >= 120 ? 0 : s.t })}>
                {s.freeze || s.t >= 120 ? '播放' : '停格'}
              </Btn>
            </Row>
            <Slide
              name="平移載片"
              min={-110}
              max={110}
              value={s.offset}
              display={s.offset === 0 ? '置中' : s.offset > 0 ? '向右' : '向左'}
              onChange={(offset) => set({ ...s, offset })}
            />
            <div className="brief">{clear ? bio[0] : '只找到小點。提高倍率看看。'}</div>
          </>
        ) : (
          <Notebook title={s.mode === 1 ? '標本線索' : '模型線索'}>{s.mode === 1 ? bio[0] : bio[1]}</Notebook>
        )}
        <Inventory items={people} value={s.guess} onChange={(guess) => set({ ...s, guess })} />
        <Btn kind="main" onClick={snap} disabled={s.album.length === 4}>
          <Camera size={17} />
          貼標籤留影
        </Btn>
      </Panel>
    </Quest>
  )
}
const visits = [
  ['消化道 · 甲', '微生物甲長期存在', '協助利用部分食物成分', '這份紀錄見到幫助'],
  ['皮膚 · 乙', '微生物乙在破損處增加', '對照資料支持乙造成局部傷害', '這份紀錄見到傷害'],
  ['皮膚 · 甲', '拍到外形像甲的微生物', '沒有其他觀察或對照', '不同位置，沒有充分證據'],
]
const viewLines = [
  [
    [38, 46, 52, 60, 64],
    [30, 35, 41, 49, 56],
    [55, 51, 46, 41, 35],
  ],
  [
    [26, 40, 57, 80, 92],
    [69, 51, 36, 21, 15],
    [39, 42, 43, 41, 35],
  ],
  [[12, 21, 20, 23, 29], [], [35, 46, 57, 58, 51]],
]
function Neighbors() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ index: 0, filters: [] as number[], tag: -1 })
  const id = shuffle(range(3), seed * 529)[s.index],
    c = visits[id],
    lines = viewLines[id],
    terms = ['微生物', '宿主反應', '攝影光度']
  function pick(i: number) {
    if (s.filters.length === 2 && !s.filters.includes(i)) return say('鏡頭都用完了，先卸下一個。')
    set({ ...s, filters: addOrRemove(s.filters, i) })
  }
  function finish() {
    if (!s.filters.includes(0) || !s.filters.includes(1))
      return say('一個鏡頭追微生物，另一個查看宿主反應。兩邊資料都要找過。')
    if (s.tag !== id)
      return say(id === 2 ? '沒有對照，只看到一種生物能知道結果嗎？' : '注意宿主紀錄裡的功能或影響。', 'miss')
    if (s.index === 2) return win('換位置也要重查。只有一起出現的紀錄，還不知道是幫助或傷害。')
    set({ index: s.index + 1, filters: [], tag: -1 })
    say(c[3] + '。新鏡頭已送達。', 'ok')
  }
  return (
    <Quest
      title="把兩個鏡頭分給同一筆虛構紀錄，疊看微生物和宿主，再把三份委託送回正確的信箱。"
      foot="示意紀錄，宿主曲線越高代表指定功能越完整。單靠相關曲線無法證實因果。不能用這份遊戲紀錄判斷任何人的健康狀態。"
    >
      <Board>
        <Scene label={c[0]} color="#fae4dc" h={193}>
          {id === 0 ? (
            <path
              d="M44 65H572Q641 65 576 118H80Q28 118 68 158H562"
              stroke="#d27478"
              strokeWidth="43"
              fill="none"
              strokeLinecap="round"
            />
          ) : (
            <>
              {range(14).map((i) => (
                <rect
                  x={i * 49}
                  y="95"
                  key={i}
                  width="46"
                  height="93"
                  rx="16"
                  fill={id === 1 && i === 7 ? '#ba5c63' : '#e4aa87'}
                />
              ))}
            </>
          )}
          {s.filters.includes(0) &&
            range(11).map((i) => (
              <g
                key={i}
                transform={
                  'translate(' +
                  (65 + i * 53) +
                  ' ' +
                  (id === 0 ? 91 + 12 * Math.sin(i) : 68 + 12 * Math.sin(i)) +
                  ') rotate(' +
                  i * 65 +
                  ')'
                }
              >
                <Micro n={3} k={0.2} />
              </g>
            ))}
          <Chip x={145} y={31} w={242} label={c[0]} />
        </Scene>
        <Trail
          xLabel="紀錄順序"
          lines={s.filters.map((i) => ({
            values: lines[i],
            label: terms[i],
            color: ['#7860a7', '#24775a', '#b0662a'][i],
          }))}
          h={174}
        />
      </Board>
      <Panel>
        <Row>
          <Stat name="委託" value={s.index + 1 + ' / 3'} />
          <Stat name="鏡頭" value={s.filters.length + ' / 2'} />
        </Row>
        <Choices items={terms} value={s.filters} onChange={pick} />
        <Notebook title={c[0]}>
          {s.filters.map((i) => (i < 2 ? c[i + 1] : '照明略變')).join('。') || '點選鏡頭疊圖。'}
        </Notebook>
        <Choices items={['有益', '有害', '線索不足']} value={s.tag} onChange={(tag) => set({ ...s, tag })} />
        <Confirm onClick={finish}>投遞紀錄</Confirm>
      </Panel>
    </Quest>
  )
}

const stallNames = ['膨起的麵包', '一瓶醬油', '傘下的印花']
const kitchen = ['酵母', '麴菌（黴菌）', '乳酸菌', '蕈類', '綠色植物']
const stamps = [[0], [1, 0, 2], [3]]
const hints = [
  ['切片裡有許多氣孔。', '這款麵包使用會放出二氧化碳的出芽真菌。'],
  ['此瓶釀造紀錄有三種角色。', '絲狀真菌、帶來酸味的細菌和一種出芽真菌共同參與。'],
  ['傘下有一片片蕈褶。', '另一張紀錄呈放射狀孢子印。這是形成子實體的真菌。'],
]
function Kitchen() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ current: 0, view: 0, selected: [] as number[], seen: false, saved: [] as number[] })
  const stall = shuffle(range(3), seed * 117)[s.current]
  function save() {
    if (!s.seen) return say('拉開旁邊的照片看第二個線索。')
    if (s.selected.some((n) => !stamps[stall].includes(n)))
      return say('這張標籤多了一個角色。只貼有證據的生物。', 'miss')
    if (stamps[stall].length !== s.selected.length) return say('紀錄裡還少了一位。可以選不只一個。', 'miss')
    if (s.current === 2) {
      set({ ...s, saved: unique([...s.saved, stall]) })
      return win('招牌都貼回來了！同一瓶醬油可以有好幾種微生物的功勞。')
    }
    set({ current: s.current + 1, view: 0, selected: [], seen: false, saved: [...s.saved, stall] })
    say('一個攤位修好了。下一家來了！', 'ok')
  }
  return (
    <Quest
      title="翻看攤販留下的兩張圖，修回三張招牌。只貼有紀錄的生物，可能不只一個。"
      theme="sunset"
      foot="這裡重建特定食品的既有紀錄，其他配方可能不同。圖卡為手繪示意，孢子印的顏色因種類而異。"
    >
      <Board>
        <Scene h={365} label={stallNames[stall]} color="#fff1d4">
          <rect
            x="26"
            y="62"
            width="608"
            height="280"
            rx="25"
            fill="#fffaf2"
            stroke="#d3a670"
            strokeWidth="4"
          />
          <Chip x={330} y={54} w={285} active label={stallNames[stall]} color="#86502e" />
          {stall === 0 ? (
            <g transform="translate(330 210)" stroke="#9c5633" strokeWidth="6">
              <path
                d="M-134-10C-192-109-72-126 0-91C95-134 179-78 135-8L122 100H-123Z"
                fill={s.view ? '#ffe7a0' : '#dc8b3b'}
              />
              {s.view
                ? range(29).map((i) => (
                    <ellipse
                      key={i}
                      cx={(i % 6) * 40 - 100}
                      cy={Math.floor(i / 6) * 35 - 61}
                      rx={(i % 7) + 5}
                      ry={4 + (i % 9)}
                      fill="#d3a55d"
                      strokeWidth="1"
                    />
                  ))
                : range(4).map((i) => (
                    <path
                      key={i}
                      transform={'translate(' + (-100 + i * 60) + ' -79)'}
                      d="M0 0q0 38 28 65"
                      strokeWidth="16"
                      stroke="#ffcc71"
                      fill="none"
                      strokeLinecap="round"
                    />
                  ))}
            </g>
          ) : stall === 1 ? (
            <g>
              <path
                d="M289 104H371V152Q428 174 428 212V309H232V212Q232 174 289 152Z"
                fill="#71351f"
                stroke="#552c1f"
                strokeWidth="5"
              />
              <rect x="275" y="94" width="110" height="31" rx="8" fill="#d35035" />
              <Chip x={330} y={242} label="醬油" size={29} w={152} h={80} color="#a55b36" />
              {s.view && (
                <>
                  <g transform="translate(107 176)" stroke="#367354" fill="none" strokeWidth="4">
                    <path d="M-47 47Q-22 17-42-26M-24 28L24-17M-3 7L26 27" />
                    {[-45, 28].map((i) => (
                      <circle key={i} cx={i} cy="-23" fill="#709a5d" r="22" />
                    ))}
                  </g>
                  <Micro x={538} y={158} n={3} k={0.76} />
                  <Micro x={535} y={267} n={2} k={0.64} />
                </>
              )}
            </g>
          ) : (
            <g transform="translate(330 207)">
              {!s.view && (
                <path d="M-24 16L-33 106H38L25 16" fill="#e7c494" stroke="#996a42" strokeWidth="4" />
              )}
              <g transform={'scale(1 ' + (s.view ? 1 : 0.52) + ') translate(0 ' + (s.view ? 0 : -60) + ')'}>
                <circle
                  r="115"
                  stroke="#ae5a3c"
                  strokeWidth={s.view ? 0 : 15}
                  fill={s.view ? '#fff9ef' : '#fac783'}
                />
                {range(48).map((i) => (
                  <path
                    key={i}
                    transform={'rotate(' + i * 7.5 + ')'}
                    d={'M0 ' + (-107 + (i % 5)) + 'V' + (-24 - (i % 3) * 7)}
                    fill="none"
                    stroke={s.view ? '#75422b' : '#f9edbd'}
                    strokeWidth={s.view ? 5 : 6}
                    strokeDasharray={s.view ? '3 2' : ''}
                  />
                ))}
                <circle r="24" fill="#fff4d2" />
              </g>
            </g>
          )}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="招牌" value={s.saved.length + ' / 3'} />
          <Btn kind="amber" onClick={() => set({ ...s, view: 1 - s.view, seen: true })}>
            {s.view ? '回到原圖' : '翻看第二張'}
          </Btn>
        </Row>
        <Notebook title={stallNames[stall]}>{hints[stall][s.view]}</Notebook>
        <Inventory
          items={kitchen}
          value={s.selected}
          onChange={(i) => set({ ...s, selected: addOrRemove(s.selected, i) })}
        />
        <Confirm onClick={save}>掛回招牌</Confirm>
      </Panel>
    </Quest>
  )
}
const sheets = ['佛萊明發現抑菌線索', '弗洛里、錢恩等團隊接手驗證', '抗生素逐步進入醫療應用']
const archive = [
  ['早期的意外觀察', '黴菌附近有細菌生長受影響的現象。', '支持了先前的發現，還需要人員與時間確認應用。'],
  ['跨領域合作', '不同研究人員接續研究，累積效果與應用的證據。', '僅靠最初的觀察無法補上這一段。'],
  [
    '使用的界線',
    '依專業醫療人員指示使用，避免不必要的使用。',
    '抗生素不能治療病毒感染。不當使用增加抗藥性風險。',
  ],
]
function Archive() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ n: 0, chosen: -1 })
  const gap = shuffle(range(3), seed * 87)[s.n],
    order = shuffle(range(3), seed + 381 * s.n)
  function place() {
    if (s.chosen !== gap) return say('這張史料跟前後兩格重複或接不起來。翻一張別的檔案。', 'miss')
    if (s.n === 2) return win('展板修好！初步發現、團隊驗證和後來的合理使用，是三段不同的故事。')
    set({ n: s.n + 1, chosen: -1 })
    say('缺頁補好了！下一塊展板少了不同的一段。', 'ok')
  }
  return (
    <Quest
      title="手邊只夠補一格。翻資料夾，把博物館缺少的那段故事放回去，接好三塊展板。"
      theme="night"
      foot="科學史內容為摘要，參考 Science History Institute 的佛萊明、弗洛里及錢恩傳記。合理使用原則參考世界衛生組織。"
    >
      <Board>
        <Scene label="盤尼西林的發現與後續" h={344} color="#efe7d3">
          {sheets.map((label, i) => (
            <g key={i} transform={'translate(330 ' + (60 + i * 111) + ')'}>
              <rect
                x="-290"
                y="-41"
                width="580"
                height="81"
                rx="16"
                fill={i === gap ? '#fff4bc' : '#fffdfa'}
                stroke={i === gap ? '#a86b2a' : '#947353'}
                strokeWidth="3"
                strokeDasharray={i === gap ? '11 5' : ''}
              />
              <circle cx="-241" r="22" fill="#995334" />
              <text x="-241" y="7" fontSize="20" fill="#fff" textAnchor="middle">
                {i + 1}
              </text>
              <text x="19" y="8" fontSize="22" textAnchor="middle">
                {i === gap ? (s.chosen < 0 ? '缺頁' : archive[s.chosen][0]) : label}
              </text>
              {i !== 2 && <Arrow x={0} y={42} toX={0} toY={68} color="#8b6037" />}
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Stat name="展板" value={s.n + 1 + ' / 3'} />
        <Inventory
          items={order.map((n) => archive[n][0])}
          cols={1}
          value={order.indexOf(s.chosen)}
          onChange={(j) => set({ ...s, chosen: order[j] })}
        />
        {s.chosen >= 0 && (
          <Notebook title={archive[s.chosen][0]}>
            {archive[s.chosen][1]} {archive[s.chosen][2]}
          </Notebook>
        )}
        <Confirm onClick={place} disabled={s.chosen < 0}>
          補上缺頁
        </Confirm>
      </Panel>
    </Quest>
  )
}
export default function B10() {
  const { a } = useGame()
  return a === 'a' ? <Film /> : a === 'b' ? <Neighbors /> : a === 'c' ? <Kitchen /> : <Archive />
}
