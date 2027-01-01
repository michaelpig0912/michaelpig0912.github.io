import {test as base,expect} from '@playwright/test'
export const test=base.extend({
  page:async({page},use)=>{
    const errors:string[]=[]
    page.on('pageerror',e=>errors.push(e.message))
    await use(page)
    expect(errors).toEqual([])
  }
})
export {expect}
