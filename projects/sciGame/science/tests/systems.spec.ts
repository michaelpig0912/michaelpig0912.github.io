import { test, expect } from './game-session'
import { play } from './play'
test('兩道防線與免疫記憶', async ({ page }) => {
  const { start, hit, won, slide, panel } = play(page)
  await start('A12a')
  await hit('左側', '跟拍這一段')
  await expect(panel).toContainText('完整皮膚 ✓')
  await hit('破口', '跟拍這一段')
  await won()
  await start('A12b')
  await slide('觀察窗', 4)
  await hit('播放並留影')
  await expect(panel).toContainText('遇到甲 ✓')
  await hit('遇到乙', '沒有明顯差異', '播放並留影')
  await won()
})
test('尺掉落、神經訊號、感覺觀察', async ({ page }) => {
  const { start, hit, won, slide, stage, panel } = play(page)
  await start('A13a')
  await hit('準備', '接住')
  await expect(panel).toContainText('預按')
  for (let i = 0; i < 3; i++) {
    await hit('準備')
    await expect.poll(() => stage.textContent(), { intervals: [80] }).toContain('接住！')
    await hit('接住')
  }
  await hit('收進測量簿')
  await won()
  await start('A13b')
  await hit(
    '受器',
    '感覺神經',
    '脊髓',
    '運動神經',
    '肌肉',
    '放大神經元',
    '回路線圖',
    '看到球伸手',
    '受器',
    '感覺神經',
    '大腦',
    '脊髓',
    '運動神經',
    '肌肉',
  )
  await won()
  await start('A13c')
  for (const v of [45, 30, 65]) {
    await slide('對比', v)
    await hit('開始觀察', '看到左側')
  }
  await won()
})
test('神經和內分泌訊息、回饋、候選', async ({ page }) => {
  const { start, hit, won, panel, stage } = play(page)
  await start('A14a')
  await hit('耳朵受器', '中樞神經', '運動神經', '腿部肌肉', '試送')
  await expect(panel).toContainText('起跑快線 ✓')
  await hit('心臟廣播', '中樞神經', '腎上腺', '血液', '心臟', '試送')
  await won()
  await start('A14b')
  await hit('胰島素作用', '升糖素作用', '保持觀察', '升糖素作用')
  await won()
  await start('A14c')
  for (let turn = 0; turn < 3; turn++) {
    for (const [index, key] of ['生長紀錄', '代謝紀錄', '緊急反應'].entries()) {
      await hit(key)
      if ((await stage.textContent())?.includes(['生長激素', '甲狀腺素', '腎上腺素'][index])) {
        const choices = ['腦垂腺', '甲狀腺', '腎上腺'].filter((_, i) => i !== index)
        await hit(...choices, '存檔')
        break
      }
      await hit('倒帶')
    }
  }
  await won()
})
test('呼吸模型、氣體移動、細胞呼吸', async ({ page }) => {
  const { start, slide, hit, won } = play(page)
  await start('A16a')
  for (const n of [9, 1]) {
    await slide('橫膈下降', n)
    await slide('肋骨上抬', n)
    await hit('拍下來')
  }
  await hit('魚鰓', '放大交換面', '拍下來', '昆蟲氣管', '放大交換面', '拍下來')
  await won()
  await start('A16b')
  await hit('肺部血液', '組織血液', '細胞', '二氧化碳票', '組織血液', '肺部血液', '肺泡', '等量吸入氣')
  await won()
  await start('A16c')
  await hit('同條件空容器', '關燈', '粒線體', '根細胞', '粒線體', '葉肉細胞', '粒線體')
  await won()
})
test('回收管線與水量收支', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('A17a')
  await hit(
    '腎臟過濾',
    '輸尿管',
    '膀胱',
    '尿道',
    '葡萄糖',
    '腎臟過濾',
    '回到血液',
    '水',
    '腎臟過濾',
    '回到血液',
    '肺',
    '皮膚',
    '腎臟',
    '消化道',
  )
  await won()
  await start('A17b')
  await hit('汗水圖層', '呼氣圖層')
  for (const [i, v] of ['涼爽', '炎熱', '運動後'].entries()) {
    await hit(v)
    await slide('預估尿量', [6, 3, 1][i])
    await hit('打開帳本')
  }
  await won()
})
test('乾濕賽道、恢復窗、環境干擾', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('A18a')
  await hit('風道', '第 1 段', '樹蔭', '第 2 段', '第 3 段', '開始接力')
  await won()
  await start('A18b', 2)
  for (const t of [8, 11]) {
    await slide('記到第幾格', t)
    await hit('補拍')
  }
  await hit('心跳 ✓', '呼吸 ✓', '血壓', '呼出氣 CO₂')
  for (const t of [6, 14]) {
    await slide('記到第幾格', t)
    await hit('補拍')
  }
  await won()
  await start('A18c')
  await slide('一起上升的起點', 4)
  await hit('記下這兩條線', '環境溫度', '記下這兩條線', '只改空氣，其他相同', '可能相關，還需查證')
  await won()
})
