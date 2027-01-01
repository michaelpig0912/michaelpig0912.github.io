import discoveries from './discoveries.json'
import { games, gameFor, allMissions, semester, units } from '../lib/catalog'
export type Entry = { id: string; name: string; note: string; hint: string; tasks: string[]; unit: string }
const natural: Record<string, string[]> = {
  ...discoveries,
  A01: [
    '休眠的種子',
    '在條件合適前，活著的種子可能長時間沒有明顯變化。觀察生命現象時，時間長短和對照組都很重要。',
  ],
  A02: ['洋蔥表皮', '顯微鏡下規則的格子來自相鄰細胞的細胞壁。換高倍時能看到更小的範圍，先把目標置中很有用。'],
  A03: ['葉肉細胞', '葉肉細胞常有許多葉綠體。洋蔥鱗葉內表皮和多數根部細胞也屬於植物，卻不一定看得見葉綠體。'],
  A04: [
    '細胞膜',
    '細胞膜有選擇性。水分子可以往返，在兩側壓力相同且溶質無法穿膜時，水會淨移向溶質較濃的一側。',
  ],
  A05: ['心肌細胞', '許多心肌細胞共同收縮。細胞和其他成分組成組織，不同的組織再組成心臟這個器官。'],
  A06: ['稻米', '米飯富含澱粉，遇碘液會呈藍黑色。在同樣條件下與已知樣本對照，能讓推論更有根據。'],
  A07: ['消化酵素', '酵素可以促進特定反應。溫度、酸鹼值等因素影響酵素活性，每一種酵素適合的條件可能不同。'],
  A08: ['保衛細胞', '保衛細胞調節氣孔。白天吸收二氧化碳的植物在乾熱時若讓氣孔開得太久，常會損失較多水分。'],
  A09: ['小腸絨毛', '小腸內壁的絨毛增加吸收面積。把飯粒磨碎可以增加接觸面積，還需要消化酵素把大分子分解。'],
  A10: ['木質部', '水與溶解的礦物質可從根沿木質部到葉。糖則由韌皮部送往需要或儲存它們的地方。'],
  A11: [
    '紅血球',
    '人類成熟紅血球呈雙凹圓盤形，隨血液流動，透過血紅素運送大部分的氧。血管依相對於心臟的流向命名。',
  ],
  A12: ['皮膚', '完整的皮膚可以阻隔許多外來物。淋巴系統也參與防禦，特定的免疫記憶能在下次相遇時幫上忙。'],
  A13: ['神經元', '感覺神經把訊息傳到中樞，運動神經可把指令傳到肌肉。有些反射可在脊髓完成，訊息也會送往腦。'],
  A14: ['胰臟', '胰臟既會分泌消化液，也能經由激素參與血糖調節。人體的恆定是動態調節的結果。'],
  A15: ['向光的幼苗', '許多幼苗的莖會向光源彎曲。觀察新生長的部分，較容易看出最近光源方向的影響。'],
  A16: ['肺泡', '肺泡壁很薄，周圍有微血管，適合氣體交換。細胞利用養分釋放能量的過程叫細胞呼吸。'],
  A17: ['腎臟', '在簡化模型裡，水和一些小分子進入濾液。身體會再回收一部分物質，剩下的尿液流到輸尿管。'],
  A18: ['汗腺', '汗水蒸發會帶走熱量。濕度高時蒸發較慢，即使出汗，散熱效果仍可能受限。'],
  B01: ['根尖', '根尖附近的分生組織常可見分裂中的細胞。染色體資料經複製和分配，讓新細胞保有完整的資訊。'],
  B02: ['草莓的匍匐莖', '草莓能用匍匐莖長出新植株，也能利用種子繁殖。營養繁殖產生的後代通常與原植株很相似。'],
  B03: ['花粉粒', '花粉落上相容的柱頭是授粉。花粉管可讓精細胞接近胚珠內的卵細胞，受精後胚珠逐漸形成種子。'],
  B04: ['受精卵', '人類的精卵通常在輸卵管相遇。受精後細胞分裂並往子宮移動，之後胚胎可在子宮內膜著床。'],
  B05: ['豌豆', '孟德爾從許多後代的性狀統計推論遺傳因子。機率描述大量試驗的趨勢，小樣本可能相差很大。'],
  B06: ['染色體', '染色體包含 DNA，基因是與功能有關的 DNA 片段。有些性狀由多個基因和環境共同影響。'],
  B07: ['玉米', '玉米是重要農作物，也曾幫助研究者發現遺傳物質中的移動元件。科學發現仰賴多方證據。'],
  B08: ['三葉蟲', '三葉蟲是已滅絕的海洋節肢動物。化石與保存它們的岩層能提供古代生物和環境的線索。'],
  B09: ['臺灣紋白蝶', '辨認蝴蝶可以觀察觸角和翅紋。檢索表的每個分岔都需要可見的證據，俗名可能因地區而異。'],
  B10: ['草履蟲', '草履蟲是一個細胞構成的個體，表面有許多纖毛。微小生物之間的構造與生活方式差異很大。'],
  B11: ['蕨類', '蕨類有維管束。一些蕨葉背面的孢子囊堆裡有許多孢子囊，成熟後可釋出孢子。'],
  B12: ['大翅鯨', '鯨用肺呼吸，也會哺乳。和魚相似的流線外形適合游泳，單憑生活在水中無法判斷動物的類別。'],
  B13: ['校園草地', '同種生物在特定時間和地點構成族群。改變樣區位置、數量或調查時段，都可能影響估計。'],
  B14: ['池塘藻類', '藻類是池塘的重要生產者。水蚤攝食微小的藻，部分小魚又會吃水蚤，牽動其他族群。'],
  B15: ['分解者', '許多真菌和細菌會分解生物遺體。碳可以在生物與環境間循環，能量在傳遞時會以熱等形式散出。'],
  B16: ['石虎', '石虎需要適合覓食和躲藏的環境。道路切開棲地時，安全通道和相連的植被有機會降低移動風險。'],
  B17: ['飛魚', '飛魚能躍出海面滑翔。漁業與地方生活密切相關，了解季節和社群脈絡是討論海洋資源的重要起點。'],
  B18: ['坡面植被', '植被能攔截部分雨水、減慢逕流，根系有助穩固土壤。效果還會受到土質、坡度和雨勢影響。'],
  B19: [
    '黑面琵鷺',
    '黑面琵鷺有扁平如湯匙的喙，會在淺水中覓食。候鳥抵達和食物豐富的時間能否重疊，會影響補給。',
  ],
  B20: ['生質資源', '植物或有機剩餘物中的能量可以利用。土地、原料、運輸和排放都要一起考量。'],
}
export const entries: Entry[] = [
  {
    id: 'daphnia',
    name: '水蚤',
    note: '水蚤是一種微小的多細胞甲殼動物，會用觸角游動，能攝食水中的微小藻類。顯微鏡裡的主角，也是食物網的一員。',
    hint: '在顯微鏡和池塘追拍同一種小生物。',
    tasks: ['A02d', 'B14a'],
    unit: 'B5',
  },
  ...games.map((g) => ({
    id: g.id,
    name: natural[g.id][0],
    note: natural[g.id][1],
    hint: '完成《' + g.name + '》任一任務',
    tasks: g.missions.map((m) => m.id),
    unit: g.unit,
  })),
]
export const observations = (e: Entry, found: string[]) =>
  e.tasks.filter(
    (m) => found.includes(m) || (e.id === 'daphnia' && m === 'B14a' && found.includes('feeding')),
  )
export const discovered = (found: string[]) => entries.filter((e) => observations(e, found).length > 0)
export const findings = ['calm', 'corners', 'precise', 'branch', 'feeding'] as const
export const allFinds = [...allMissions.map((m) => m.id), ...findings]
type Medal = {
  id: string
  name: string
  hint: string
  symbol: string
  test: (f: string[]) => boolean
  secret?: boolean
}
export const medals: Medal[] = [
  {
    id: 'hello',
    name: '第一頁筆記',
    hint: '完成第一個任務',
    symbol: 'leaf',
    test: (f) => f.some((id) => gameFor(id)),
  },
  {
    id: 'again',
    name: '又見面了！',
    hint: '拍到整隻水蚤，再觀察牠吃藻。順序不限。',
    symbol: 'fish',
    test: (f) => f.includes('A02d') && (f.includes('B14a') || f.includes('feeding')),
    secret: true,
  },
  {
    id: 'still',
    name: '今天不插手',
    hint: '在穩定的池塘中，零干預度過三十天。',
    symbol: 'drop',
    test: (f) => f.includes('calm'),
    secret: true,
  },
  {
    id: 'turn',
    name: '轉角之前',
    hint: '四次換燈內讓幼苗繞過兩道遮板，抵達出口。',
    symbol: 'sprout',
    test: (f) => f.includes('corners'),
    secret: true,
  },
  {
    id: 'focus',
    name: '一拍即中',
    hint: '換到高倍後第一次拍照就找回細胞。',
    symbol: 'camera',
    test: (f) => f.includes('precise'),
    secret: true,
  },
  {
    id: 'contrast',
    name: '另一條時間線',
    hint: '回到過去改變一個決定，再對照兩次結果。',
    symbol: 'history',
    test: (f) => f.includes('branch'),
    secret: true,
  },
  {
    id: 'complete',
    name: '玩出新花樣',
    hint: '完成同一款遊戲的全部任務。',
    symbol: 'star',
    test: (f) => games.some((g) => g.missions.every((m) => f.includes(m.id))),
  },
  {
    id: 'heart',
    name: '一路相隨',
    hint: '從氧氣進入肺泡到紅血球送氧，完成兩趟跟拍。',
    symbol: 'heart',
    test: (f) => f.includes('A11a') && f.includes('A16b'),
  },
  {
    id: 'plant',
    name: '綠手指',
    hint: '探索光合作用、蒸散、向光與授粉。',
    symbol: 'tree',
    test: (f) => ['A08a', 'A10c', 'A15a', 'B03a'].every((id) => f.includes(id)),
  },
  {
    id: 'evidence',
    name: '不急著下結論',
    hint: '在豌豆家系、化石紀錄和野外調查找到證據。',
    symbol: 'search',
    test: (f) => ['B05c', 'B08b', 'B09a'].every((id) => f.includes(id)),
  },
  {
    id: 'earth',
    name: '小島守護者',
    hint: '從 B16 到 B20，每款環境與永續活動各完成一個任務。',
    symbol: 'earth',
    test: (f) => games.filter((g) => g.unit === 'B6').every((g) => g.missions.some((m) => f.includes(m.id))),
  },
  {
    id: 'page',
    name: '自然收藏家',
    hint: '解鎖十張圖鑑。',
    symbol: 'book',
    test: (f) => discovered(f).length >= 10,
  },
  {
    id: 'first',
    name: '走過七上',
    hint: '七上每個單元至少有一個完成的任務。',
    symbol: 'sun',
    test: (f) => [1, 2, 3, 4, 5, 6].every((n) => f.some((id) => gameFor(id)?.unit === 'A' + n)),
  },
  {
    id: 'second',
    name: '走過七下',
    hint: '七下每個單元至少有一個完成的任務。',
    symbol: 'moon',
    test: (f) => [1, 2, 3, 4, 5, 6].every((n) => f.some((id) => gameFor(id)?.unit === 'B' + n)),
  },
  {
    id: 'archivist',
    name: '島嶼博物誌',
    hint: '解鎖七年級全部 39 張圖鑑。',
    symbol: 'crown',
    test: (f) => entries.filter((e) => /^[AB]/.test(e.unit)).every((e) => observations(e, f).length > 0),
  },
  {
    id: 'all',
    name: '環島完成',
    hint: '七年級 107 個任務都留下足跡。',
    symbol: 'trophy',
    test: (f) => allMissions.filter((m) => /^[AB]/.test(m.id)).every((m) => f.includes(m.id)),
  },
  ...['C', 'D', 'E', 'F', 'X'].map(
    (t): Medal => ({
      id: 'route' + t,
      name: '走過' + semester(t),
      hint: semester(t) + '每個單元至少完成一個任務。',
      symbol: t === 'X' ? 'earth' : 'CE'.includes(t) ? 'sun' : 'moon',
      test: (f) =>
        units.filter((u) => u.id.startsWith(t)).every((u) => f.some((id) => gameFor(id)?.unit === u.id)),
    }),
  ),
  ...[
    ['lens', '從一滴水到星空', 'A02c', 'C07b', 'X01a'],
    ['route', '海岸巡護員', 'B17a', 'F07a', 'F08b'],
    ['current', '城市亮起來', 'E05b', 'F02a', 'X03b'],
    ['climate', '明天的棲地', 'B19a', 'F09c', 'X05c'],
  ].map(
    ([id, name, ...tasks]): Medal => ({
      id,
      name,
      hint: '完成 ' + tasks.join('、') + '。',
      symbol: 'book',
      test: (f) => tasks.every((m) => f.includes(m)),
    }),
  ),
  {
    id: 'archive3',
    name: '自然博物館',
    hint: '集齊所有年級與跨科圖鑑。',
    symbol: 'crown',
    test: (f) => discovered(f).length === entries.length,
  },
  {
    id: 'master3',
    name: '走遍自然探險島',
    hint: '留下全部 ' + allMissions.length + ' 個任務的足跡。',
    symbol: 'trophy',
    test: (f) => allMissions.every((m) => f.includes(m.id)),
  },
]
export const earned = (found: string[]) => medals.filter((m) => m.test(found)).map((m) => m.id)
