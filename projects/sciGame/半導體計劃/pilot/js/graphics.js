(function(A) {
  'use strict';
  const paths = {
    play:'<path d="M6 4.7q0-2 2-1l12 7q2 1.3 0 2.6l-12 7q-2 1-2-1Z" fill="currentColor" stroke="none"/>',
    trophy:'<path d="M7 4h10v4c0 4-2 7-5 7s-5-3-5-7zM7 6H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v5m-5 0h10"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12"/>',
    silent:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
    back:'<path d="m10 5-7 7 7 7M3 12h18"/>',
    next:'<path d="m14 5 7 7-7 7M3 12h18"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    check:'<path d="m4.5 12.5 5 5 10-11"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>',
    pause:'<path d="M6.5 4h3v16h-3zm8 0h3v16h-3z" fill="currentColor"/>',
    info:'<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 0 1 6 0c0 2.5-3 2.4-3 5m0 3h.01"/>',
    replay:'<path d="M4 5v6h6M4.2 11a8.1 8.1 0 1 1 2 6"/>',
    swap:'<path d="M4 8h16l-4-4M20 16H4l4 4"/>',
    home:'<path d="m2 11 10-8 10 8m-17-2v11h5v-6h4v6h5V9"/>',
    star:'<path d="m12 2 3.1 6.2 6.9 1-5 4.9 1.2 7-6.2-3.3L5.8 21 7 14 2 9.2l6.9-1Z" fill="currentColor"/>',
    press:'<path d="M9 12V5a1.8 1.8 0 0 1 3.6 0v6-2a1.8 1.8 0 0 1 3.5 0v2-1a1.8 1.8 0 0 1 3.5 0v6l-2.5 5H9l-5-6c-2-3 .5-4.5 2.5-2.8L9 14zM5 7q-2-4 2-6"/>',
    bolt:'<path d="m14 2-11 13h8l-1 7 11-13h-8Z" fill="currentColor"/>',
    fire:'<path d="M11 2c2 6-4 6-4 11q-2 0-2-3-4 11 7 11 9 0 7-10-1 3-3 3 2-8-5-12Z" fill="currentColor"/>',
    flag:'<path d="M5 21V4q3-2 7 0t7 0v10q-3 2-7 0t-7 0"/>',
    speed:'<path d="M3 18a10 10 0 1 1 18 0ZM12 14l4-6"/><circle cx="12" cy="14" r="1"/>',
    eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
    mark:'<path d="m12 2 5 5-5 5-5-5Z" fill="currentColor"/><path d="M12 12v10"/>',
    book:'<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14"/>',
    wrench:'<path d="M14 3a6 6 0 0 0-4 8L3 18q-2 3 2 4 1 0 2-1l7-7a6 6 0 0 0 7-7l-4 3-4-3 2-4Z"/>',
    save:'<path d="M4 4h13l3 3v13H4ZM8 4v6h8V4M8 20v-6h8v6"/>'
  };
  function icon(name, size=21) {
    return `<svg class="icon ico-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  }
  function mascot(id,mood='smile'){
    return '<span class="mascot" aria-hidden="true">'+A.pixel.pic(id,54,mood)+'</span>';
  }
  A.art={icon,mascot};
})(Arcade);
