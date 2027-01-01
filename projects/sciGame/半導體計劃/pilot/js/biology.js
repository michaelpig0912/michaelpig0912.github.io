/* 自動產生。修改 biology/src 後執行 npm run build。 */
"use strict";(()=>{var Gx=Object.create;var vr=Object.defineProperty;var Fx=Object.getOwnPropertyDescriptor;var _x=Object.getOwnPropertyNames;var Vx=Object.getPrototypeOf,Xx=Object.prototype.hasOwnProperty;var ka=(e,a)=>()=>{try{return a||e((a={exports:{}}).exports,a),a.exports}catch(t){throw a=0,t}};var Px=(e,a,t,l)=>{if(a&&typeof a=="object"||typeof a=="function")for(let u of _x(a))!Xx.call(e,u)&&u!==t&&vr(e,u,{get:()=>a[u],enumerable:!(l=Fx(a,u))||l.enumerable});return e};var ge=(e,a,t)=>(t=e!=null?Gx(Vx(e)):{},Px(a||!e||!e.__esModule?vr(t,"default",{value:e,enumerable:!0}):t,e));var qr=ka(E=>{"use strict";var Ld=Symbol.for("react.transitional.element"),Qx=Symbol.for("react.portal"),jx=Symbol.for("react.fragment"),Yx=Symbol.for("react.strict_mode"),Zx=Symbol.for("react.profiler"),Kx=Symbol.for("react.consumer"),Jx=Symbol.for("react.context"),Wx=Symbol.for("react.forward_ref"),$x=Symbol.for("react.suspense"),eh=Symbol.for("react.memo"),wr=Symbol.for("react.lazy"),ah=Symbol.for("react.activity"),Ir=Symbol.iterator;function th(e){return e===null||typeof e!="object"?null:(e=Ir&&e[Ir]||e["@@iterator"],typeof e=="function"?e:null)}var Dr={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Tr=Object.assign,Br={};function fl(e,a,t){this.props=e,this.context=a,this.refs=Br,this.updater=t||Dr}fl.prototype.isReactComponent={};fl.prototype.setState=function(e,a){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,a,"setState")};fl.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function zr(){}zr.prototype=fl.prototype;function yd(e,a,t){this.props=e,this.context=a,this.refs=Br,this.updater=t||Dr}var Sd=yd.prototype=new zr;Sd.constructor=yd;Tr(Sd,fl.prototype);Sd.isPureReactComponent=!0;var Ar=Array.isArray;function gd(){}var ee={H:null,A:null,T:null,S:null},Rr=Object.prototype.hasOwnProperty;function Cd(e,a,t){var l=t.ref;return{$$typeof:Ld,type:e,key:a,ref:l!==void 0?l:null,props:t}}function lh(e,a){return Cd(e.type,a,e.props)}function bd(e){return typeof e=="object"&&e!==null&&e.$$typeof===Ld}function uh(e){var a={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return a[t]})}var kr=/\/+/g;function hd(e,a){return typeof e=="object"&&e!==null&&e.key!=null?uh(""+e.key):a.toString(36)}function oh(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(gd,gd):(e.status="pending",e.then(function(a){e.status==="pending"&&(e.status="fulfilled",e.value=a)},function(a){e.status==="pending"&&(e.status="rejected",e.reason=a)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}function ol(e,a,t,l,u){var o=typeof e;(o==="undefined"||o==="boolean")&&(e=null);var f=!1;if(e===null)f=!0;else switch(o){case"bigint":case"string":case"number":f=!0;break;case"object":switch(e.$$typeof){case Ld:case Qx:f=!0;break;case wr:return f=e._init,ol(f(e._payload),a,t,l,u)}}if(f)return u=u(e),f=l===""?"."+hd(e,0):l,Ar(u)?(t="",f!=null&&(t=f.replace(kr,"$&/")+"/"),ol(u,a,t,"",function(n){return n})):u!=null&&(bd(u)&&(u=lh(u,t+(u.key==null||e&&e.key===u.key?"":(""+u.key).replace(kr,"$&/")+"/")+f)),a.push(u)),1;f=0;var d=l===""?".":l+":";if(Ar(e))for(var i=0;i<e.length;i++)l=e[i],o=d+hd(l,i),f+=ol(l,a,t,o,u);else if(i=th(e),typeof i=="function")for(e=i.call(e),i=0;!(l=e.next()).done;)l=l.value,o=d+hd(l,i++),f+=ol(l,a,t,o,u);else if(o==="object"){if(typeof e.then=="function")return ol(oh(e),a,t,l,u);throw a=String(e),Error("Objects are not valid as a React child (found: "+(a==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":a)+"). If you meant to render a collection of children, use an array instead.")}return f}function To(e,a,t){if(e==null)return e;var l=[],u=0;return ol(e,l,"","",function(o){return a.call(t,o,u++)}),l}function fh(e){if(e._status===-1){var a=e._result;a=a(),a.then(function(t){(e._status===0||e._status===-1)&&(e._status=1,e._result=t)},function(t){(e._status===0||e._status===-1)&&(e._status=2,e._result=t)}),e._status===-1&&(e._status=0,e._result=a)}if(e._status===1)return e._result.default;throw e._result}var Mr=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var a=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(a))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},dh={map:To,forEach:function(e,a,t){To(e,function(){a.apply(this,arguments)},t)},count:function(e){var a=0;return To(e,function(){a++}),a},toArray:function(e){return To(e,function(a){return a})||[]},only:function(e){if(!bd(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};E.Activity=ah;E.Children=dh;E.Component=fl;E.Fragment=jx;E.Profiler=Zx;E.PureComponent=yd;E.StrictMode=Yx;E.Suspense=$x;E.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=ee;E.__COMPILER_RUNTIME={__proto__:null,c:function(e){return ee.H.useMemoCache(e)}};E.cache=function(e){return function(){return e.apply(null,arguments)}};E.cacheSignal=function(){return null};E.cloneElement=function(e,a,t){if(e==null)throw Error("The argument must be a React element, but you passed "+e+".");var l=Tr({},e.props),u=e.key;if(a!=null)for(o in a.key!==void 0&&(u=""+a.key),a)!Rr.call(a,o)||o==="key"||o==="__self"||o==="__source"||o==="ref"&&a.ref===void 0||(l[o]=a[o]);var o=arguments.length-2;if(o===1)l.children=t;else if(1<o){for(var f=Array(o),d=0;d<o;d++)f[d]=arguments[d+2];l.children=f}return Cd(e.type,u,l)};E.createContext=function(e){return e={$$typeof:Jx,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:Kx,_context:e},e};E.createElement=function(e,a,t){var l,u={},o=null;if(a!=null)for(l in a.key!==void 0&&(o=""+a.key),a)Rr.call(a,l)&&l!=="key"&&l!=="__self"&&l!=="__source"&&(u[l]=a[l]);var f=arguments.length-2;if(f===1)u.children=t;else if(1<f){for(var d=Array(f),i=0;i<f;i++)d[i]=arguments[i+2];u.children=d}if(e&&e.defaultProps)for(l in f=e.defaultProps,f)u[l]===void 0&&(u[l]=f[l]);return Cd(e,o,u)};E.createRef=function(){return{current:null}};E.forwardRef=function(e){return{$$typeof:Wx,render:e}};E.isValidElement=bd;E.lazy=function(e){return{$$typeof:wr,_payload:{_status:-1,_result:e},_init:fh}};E.memo=function(e,a){return{$$typeof:eh,type:e,compare:a===void 0?null:a}};E.startTransition=function(e){var a=ee.T,t={};ee.T=t;try{var l=e(),u=ee.S;u!==null&&u(t,l),typeof l=="object"&&l!==null&&typeof l.then=="function"&&l.then(gd,Mr)}catch(o){Mr(o)}finally{a!==null&&t.types!==null&&(a.types=t.types),ee.T=a}};E.unstable_useCacheRefresh=function(){return ee.H.useCacheRefresh()};E.use=function(e){return ee.H.use(e)};E.useActionState=function(e,a,t){return ee.H.useActionState(e,a,t)};E.useCallback=function(e,a){return ee.H.useCallback(e,a)};E.useContext=function(e){return ee.H.useContext(e)};E.useDebugValue=function(){};E.useDeferredValue=function(e,a){return ee.H.useDeferredValue(e,a)};E.useEffect=function(e,a){return ee.H.useEffect(e,a)};E.useEffectEvent=function(e){return ee.H.useEffectEvent(e)};E.useId=function(){return ee.H.useId()};E.useImperativeHandle=function(e,a,t){return ee.H.useImperativeHandle(e,a,t)};E.useInsertionEffect=function(e,a){return ee.H.useInsertionEffect(e,a)};E.useLayoutEffect=function(e,a){return ee.H.useLayoutEffect(e,a)};E.useMemo=function(e,a){return ee.H.useMemo(e,a)};E.useOptimistic=function(e,a){return ee.H.useOptimistic(e,a)};E.useReducer=function(e,a,t){return ee.H.useReducer(e,a,t)};E.useRef=function(e){return ee.H.useRef(e)};E.useState=function(e){return ee.H.useState(e)};E.useSyncExternalStore=function(e,a,t){return ee.H.useSyncExternalStore(e,a,t)};E.useTransition=function(){return ee.H.useTransition()};E.version="19.2.6"});var lt=ka((oL,Or)=>{"use strict";Or.exports=qr()});var Er=ka(Oe=>{"use strict";var nh=lt();function Ur(e){var a="https://react.dev/errors/"+e;if(1<arguments.length){a+="?args[]="+encodeURIComponent(arguments[1]);for(var t=2;t<arguments.length;t++)a+="&args[]="+encodeURIComponent(arguments[t])}return"Minified React error #"+e+"; visit "+a+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function ut(){}var qe={d:{f:ut,r:function(){throw Error(Ur(522))},D:ut,C:ut,L:ut,m:ut,X:ut,S:ut,M:ut},p:0,findDOMNode:null},ih=Symbol.for("react.portal");function rh(e,a,t){var l=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:ih,key:l==null?null:""+l,children:e,containerInfo:a,implementation:t}}var tu=nh.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function Bo(e,a){if(e==="font")return"";if(typeof a=="string")return a==="use-credentials"?a:""}Oe.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=qe;Oe.createPortal=function(e,a){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!a||a.nodeType!==1&&a.nodeType!==9&&a.nodeType!==11)throw Error(Ur(299));return rh(e,a,null,t)};Oe.flushSync=function(e){var a=tu.T,t=qe.p;try{if(tu.T=null,qe.p=2,e)return e()}finally{tu.T=a,qe.p=t,qe.d.f()}};Oe.preconnect=function(e,a){typeof e=="string"&&(a?(a=a.crossOrigin,a=typeof a=="string"?a==="use-credentials"?a:"":void 0):a=null,qe.d.C(e,a))};Oe.prefetchDNS=function(e){typeof e=="string"&&qe.d.D(e)};Oe.preinit=function(e,a){if(typeof e=="string"&&a&&typeof a.as=="string"){var t=a.as,l=Bo(t,a.crossOrigin),u=typeof a.integrity=="string"?a.integrity:void 0,o=typeof a.fetchPriority=="string"?a.fetchPriority:void 0;t==="style"?qe.d.S(e,typeof a.precedence=="string"?a.precedence:void 0,{crossOrigin:l,integrity:u,fetchPriority:o}):t==="script"&&qe.d.X(e,{crossOrigin:l,integrity:u,fetchPriority:o,nonce:typeof a.nonce=="string"?a.nonce:void 0})}};Oe.preinitModule=function(e,a){if(typeof e=="string")if(typeof a=="object"&&a!==null){if(a.as==null||a.as==="script"){var t=Bo(a.as,a.crossOrigin);qe.d.M(e,{crossOrigin:t,integrity:typeof a.integrity=="string"?a.integrity:void 0,nonce:typeof a.nonce=="string"?a.nonce:void 0})}}else a==null&&qe.d.M(e)};Oe.preload=function(e,a){if(typeof e=="string"&&typeof a=="object"&&a!==null&&typeof a.as=="string"){var t=a.as,l=Bo(t,a.crossOrigin);qe.d.L(e,t,{crossOrigin:l,integrity:typeof a.integrity=="string"?a.integrity:void 0,nonce:typeof a.nonce=="string"?a.nonce:void 0,type:typeof a.type=="string"?a.type:void 0,fetchPriority:typeof a.fetchPriority=="string"?a.fetchPriority:void 0,referrerPolicy:typeof a.referrerPolicy=="string"?a.referrerPolicy:void 0,imageSrcSet:typeof a.imageSrcSet=="string"?a.imageSrcSet:void 0,imageSizes:typeof a.imageSizes=="string"?a.imageSizes:void 0,media:typeof a.media=="string"?a.media:void 0})}};Oe.preloadModule=function(e,a){if(typeof e=="string")if(a){var t=Bo(a.as,a.crossOrigin);qe.d.m(e,{as:typeof a.as=="string"&&a.as!=="script"?a.as:void 0,crossOrigin:t,integrity:typeof a.integrity=="string"?a.integrity:void 0})}else qe.d.m(e)};Oe.requestFormReset=function(e){qe.d.r(e)};Oe.unstable_batchedUpdates=function(e,a){return e(a)};Oe.useFormState=function(e,a,t){return tu.H.useFormState(e,a,t)};Oe.useFormStatus=function(){return tu.H.useHostTransitionStatus()};Oe.version="19.2.6"});var vd=ka((dL,Nr)=>{"use strict";function Hr(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Hr)}catch(e){console.error(e)}}Hr(),Nr.exports=Er()});var Zr=ka(ue=>{"use strict";function Md(e,a){var t=e.length;e.push(a);e:for(;0<t;){var l=t-1>>>1,u=e[l];if(0<zo(u,a))e[l]=a,e[t]=u,t=l;else break e}}function Ma(e){return e.length===0?null:e[0]}function qo(e){if(e.length===0)return null;var a=e[0],t=e.pop();if(t!==a){e[0]=t;e:for(var l=0,u=e.length,o=u>>>1;l<o;){var f=2*(l+1)-1,d=e[f],i=f+1,n=e[i];if(0>zo(d,t))i<u&&0>zo(n,d)?(e[l]=n,e[i]=t,l=i):(e[l]=d,e[f]=t,l=f);else if(i<u&&0>zo(n,t))e[l]=n,e[i]=t,l=i;else break e}}return a}function zo(e,a){var t=e.sortIndex-a.sortIndex;return t!==0?t:e.id-a.id}ue.unstable_now=void 0;typeof performance=="object"&&typeof performance.now=="function"?(Gr=performance,ue.unstable_now=function(){return Gr.now()}):(Id=Date,Fr=Id.now(),ue.unstable_now=function(){return Id.now()-Fr});var Gr,Id,Fr,Oa=[],ot=[],sh=1,oa=null,Be=3,wd=!1,lu=!1,uu=!1,Dd=!1,Xr=typeof setTimeout=="function"?setTimeout:null,Pr=typeof clearTimeout=="function"?clearTimeout:null,_r=typeof setImmediate<"u"?setImmediate:null;function Ro(e){for(var a=Ma(ot);a!==null;){if(a.callback===null)qo(ot);else if(a.startTime<=e)qo(ot),a.sortIndex=a.expirationTime,Md(Oa,a);else break;a=Ma(ot)}}function Td(e){if(uu=!1,Ro(e),!lu)if(Ma(Oa)!==null)lu=!0,nl||(nl=!0,dl());else{var a=Ma(ot);a!==null&&Bd(Td,a.startTime-e)}}var nl=!1,ou=-1,Qr=5,jr=-1;function Yr(){return Dd?!0:!(ue.unstable_now()-jr<Qr)}function Ad(){if(Dd=!1,nl){var e=ue.unstable_now();jr=e;var a=!0;try{e:{lu=!1,uu&&(uu=!1,Pr(ou),ou=-1),wd=!0;var t=Be;try{a:{for(Ro(e),oa=Ma(Oa);oa!==null&&!(oa.expirationTime>e&&Yr());){var l=oa.callback;if(typeof l=="function"){oa.callback=null,Be=oa.priorityLevel;var u=l(oa.expirationTime<=e);if(e=ue.unstable_now(),typeof u=="function"){oa.callback=u,Ro(e),a=!0;break a}oa===Ma(Oa)&&qo(Oa),Ro(e)}else qo(Oa);oa=Ma(Oa)}if(oa!==null)a=!0;else{var o=Ma(ot);o!==null&&Bd(Td,o.startTime-e),a=!1}}break e}finally{oa=null,Be=t,wd=!1}a=void 0}}finally{a?dl():nl=!1}}}var dl;typeof _r=="function"?dl=function(){_r(Ad)}:typeof MessageChannel<"u"?(kd=new MessageChannel,Vr=kd.port2,kd.port1.onmessage=Ad,dl=function(){Vr.postMessage(null)}):dl=function(){Xr(Ad,0)};var kd,Vr;function Bd(e,a){ou=Xr(function(){e(ue.unstable_now())},a)}ue.unstable_IdlePriority=5;ue.unstable_ImmediatePriority=1;ue.unstable_LowPriority=4;ue.unstable_NormalPriority=3;ue.unstable_Profiling=null;ue.unstable_UserBlockingPriority=2;ue.unstable_cancelCallback=function(e){e.callback=null};ue.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Qr=0<e?Math.floor(1e3/e):5};ue.unstable_getCurrentPriorityLevel=function(){return Be};ue.unstable_next=function(e){switch(Be){case 1:case 2:case 3:var a=3;break;default:a=Be}var t=Be;Be=a;try{return e()}finally{Be=t}};ue.unstable_requestPaint=function(){Dd=!0};ue.unstable_runWithPriority=function(e,a){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=Be;Be=e;try{return a()}finally{Be=t}};ue.unstable_scheduleCallback=function(e,a,t){var l=ue.unstable_now();switch(typeof t=="object"&&t!==null?(t=t.delay,t=typeof t=="number"&&0<t?l+t:l):t=l,e){case 1:var u=-1;break;case 2:u=250;break;case 5:u=1073741823;break;case 4:u=1e4;break;default:u=5e3}return u=t+u,e={id:sh++,callback:a,priorityLevel:e,startTime:t,expirationTime:u,sortIndex:-1},t>l?(e.sortIndex=t,Md(ot,e),Ma(Oa)===null&&e===Ma(ot)&&(uu?(Pr(ou),ou=-1):uu=!0,Bd(Td,t-l))):(e.sortIndex=u,Md(Oa,e),lu||wd||(lu=!0,nl||(nl=!0,dl()))),e};ue.unstable_shouldYield=Yr;ue.unstable_wrapCallback=function(e){var a=Be;return function(){var t=Be;Be=a;try{return e.apply(this,arguments)}finally{Be=t}}}});var Jr=ka((iL,Kr)=>{"use strict";Kr.exports=Zr()});var ix=ka(fd=>{"use strict";var ye=Jr(),vc=lt(),ch=vd();function b(e){var a="https://react.dev/errors/"+e;if(1<arguments.length){a+="?args[]="+encodeURIComponent(arguments[1]);for(var t=2;t<arguments.length;t++)a+="&args[]="+encodeURIComponent(arguments[t])}return"Minified React error #"+e+"; visit "+a+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Ic(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Pu(e){var a=e,t=e;if(e.alternate)for(;a.return;)a=a.return;else{e=a;do a=e,(a.flags&4098)!==0&&(t=a.return),e=a.return;while(e)}return a.tag===3?t:null}function Ac(e){if(e.tag===13){var a=e.memoizedState;if(a===null&&(e=e.alternate,e!==null&&(a=e.memoizedState)),a!==null)return a.dehydrated}return null}function kc(e){if(e.tag===31){var a=e.memoizedState;if(a===null&&(e=e.alternate,e!==null&&(a=e.memoizedState)),a!==null)return a.dehydrated}return null}function Wr(e){if(Pu(e)!==e)throw Error(b(188))}function ph(e){var a=e.alternate;if(!a){if(a=Pu(e),a===null)throw Error(b(188));return a!==e?null:e}for(var t=e,l=a;;){var u=t.return;if(u===null)break;var o=u.alternate;if(o===null){if(l=u.return,l!==null){t=l;continue}break}if(u.child===o.child){for(o=u.child;o;){if(o===t)return Wr(u),e;if(o===l)return Wr(u),a;o=o.sibling}throw Error(b(188))}if(t.return!==l.return)t=u,l=o;else{for(var f=!1,d=u.child;d;){if(d===t){f=!0,t=u,l=o;break}if(d===l){f=!0,l=u,t=o;break}d=d.sibling}if(!f){for(d=o.child;d;){if(d===t){f=!0,t=o,l=u;break}if(d===l){f=!0,l=o,t=u;break}d=d.sibling}if(!f)throw Error(b(189))}}if(t.alternate!==l)throw Error(b(190))}if(t.tag!==3)throw Error(b(188));return t.stateNode.current===t?e:a}function Mc(e){var a=e.tag;if(a===5||a===26||a===27||a===6)return e;for(e=e.child;e!==null;){if(a=Mc(e),a!==null)return a;e=e.sibling}return null}var le=Object.assign,mh=Symbol.for("react.element"),Oo=Symbol.for("react.transitional.element"),pu=Symbol.for("react.portal"),ml=Symbol.for("react.fragment"),wc=Symbol.for("react.strict_mode"),cn=Symbol.for("react.profiler"),Dc=Symbol.for("react.consumer"),Va=Symbol.for("react.context"),di=Symbol.for("react.forward_ref"),pn=Symbol.for("react.suspense"),mn=Symbol.for("react.suspense_list"),ni=Symbol.for("react.memo"),ft=Symbol.for("react.lazy"),xn=Symbol.for("react.activity"),xh=Symbol.for("react.memo_cache_sentinel"),$r=Symbol.iterator;function fu(e){return e===null||typeof e!="object"?null:(e=$r&&e[$r]||e["@@iterator"],typeof e=="function"?e:null)}var hh=Symbol.for("react.client.reference");function hn(e){if(e==null)return null;if(typeof e=="function")return e.$$typeof===hh?null:e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case ml:return"Fragment";case cn:return"Profiler";case wc:return"StrictMode";case pn:return"Suspense";case mn:return"SuspenseList";case xn:return"Activity"}if(typeof e=="object")switch(e.$$typeof){case pu:return"Portal";case Va:return e.displayName||"Context";case Dc:return(e._context.displayName||"Context")+".Consumer";case di:var a=e.render;return e=e.displayName,e||(e=a.displayName||a.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case ni:return a=e.displayName||null,a!==null?a:hn(e.type)||"Memo";case ft:a=e._payload,e=e._init;try{return hn(e(a))}catch{}}return null}var mu=Array.isArray,O=vc.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,P=ch.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,_t={pending:!1,data:null,method:null,action:null},gn=[],xl=-1;function za(e){return{current:e}}function Ie(e){0>xl||(e.current=gn[xl],gn[xl]=null,xl--)}function $(e,a){xl++,gn[xl]=e.current,e.current=a}var Ba=za(null),Bu=za(null),gt=za(null),xf=za(null);function hf(e,a){switch($(gt,a),$(Bu,e),$(Ba,null),a.nodeType){case 9:case 11:e=(e=a.documentElement)&&(e=e.namespaceURI)?fc(e):0;break;default:if(e=a.tagName,a=a.namespaceURI)a=fc(a),e=Zm(a,e);else switch(e){case"svg":e=1;break;case"math":e=2;break;default:e=0}}Ie(Ba),$(Ba,e)}function Rl(){Ie(Ba),Ie(Bu),Ie(gt)}function Ln(e){e.memoizedState!==null&&$(xf,e);var a=Ba.current,t=Zm(a,e.type);a!==t&&($(Bu,e),$(Ba,t))}function gf(e){Bu.current===e&&(Ie(Ba),Ie(Bu)),xf.current===e&&(Ie(xf),_u._currentValue=_t)}var zd,es;function Ht(e){if(zd===void 0)try{throw Error()}catch(t){var a=t.stack.trim().match(/\n( *(at )?)/);zd=a&&a[1]||"",es=-1<t.stack.indexOf(`
    at`)?" (<anonymous>)":-1<t.stack.indexOf("@")?"@unknown:0:0":""}return`
`+zd+e+es}var Rd=!1;function qd(e,a){if(!e||Rd)return"";Rd=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var l={DetermineComponentFrameRoot:function(){try{if(a){var m=function(){throw Error()};if(Object.defineProperty(m.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(m,[])}catch(s){var r=s}Reflect.construct(e,[],m)}else{try{m.call()}catch(s){r=s}e.call(m.prototype)}}else{try{throw Error()}catch(s){r=s}(m=e())&&typeof m.catch=="function"&&m.catch(function(){})}}catch(s){if(s&&r&&typeof s.stack=="string")return[s.stack,r.stack]}return[null,null]}};l.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(l.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(l.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var o=l.DetermineComponentFrameRoot(),f=o[0],d=o[1];if(f&&d){var i=f.split(`
`),n=d.split(`
`);for(u=l=0;l<i.length&&!i[l].includes("DetermineComponentFrameRoot");)l++;for(;u<n.length&&!n[u].includes("DetermineComponentFrameRoot");)u++;if(l===i.length||u===n.length)for(l=i.length-1,u=n.length-1;1<=l&&0<=u&&i[l]!==n[u];)u--;for(;1<=l&&0<=u;l--,u--)if(i[l]!==n[u]){if(l!==1||u!==1)do if(l--,u--,0>u||i[l]!==n[u]){var p=`
`+i[l].replace(" at new "," at ");return e.displayName&&p.includes("<anonymous>")&&(p=p.replace("<anonymous>",e.displayName)),p}while(1<=l&&0<=u);break}}}finally{Rd=!1,Error.prepareStackTrace=t}return(t=e?e.displayName||e.name:"")?Ht(t):""}function gh(e,a){switch(e.tag){case 26:case 27:case 5:return Ht(e.type);case 16:return Ht("Lazy");case 13:return e.child!==a&&a!==null?Ht("Suspense Fallback"):Ht("Suspense");case 19:return Ht("SuspenseList");case 0:case 15:return qd(e.type,!1);case 11:return qd(e.type.render,!1);case 1:return qd(e.type,!0);case 31:return Ht("Activity");default:return""}}function as(e){try{var a="",t=null;do a+=gh(e,t),t=e,e=e.return;while(e);return a}catch(l){return`
Error generating stack: `+l.message+`
`+l.stack}}var yn=Object.prototype.hasOwnProperty,ii=ye.unstable_scheduleCallback,Od=ye.unstable_cancelCallback,Lh=ye.unstable_shouldYield,yh=ye.unstable_requestPaint,We=ye.unstable_now,Sh=ye.unstable_getCurrentPriorityLevel,Tc=ye.unstable_ImmediatePriority,Bc=ye.unstable_UserBlockingPriority,Lf=ye.unstable_NormalPriority,Ch=ye.unstable_LowPriority,zc=ye.unstable_IdlePriority,bh=ye.log,vh=ye.unstable_setDisableYieldValue,Qu=null,$e=null;function ct(e){if(typeof bh=="function"&&vh(e),$e&&typeof $e.setStrictMode=="function")try{$e.setStrictMode(Qu,e)}catch{}}var ea=Math.clz32?Math.clz32:kh,Ih=Math.log,Ah=Math.LN2;function kh(e){return e>>>=0,e===0?32:31-(Ih(e)/Ah|0)|0}var Uo=256,Eo=262144,Ho=4194304;function Nt(e){var a=e&42;if(a!==0)return a;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&261888;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function Xf(e,a,t){var l=e.pendingLanes;if(l===0)return 0;var u=0,o=e.suspendedLanes,f=e.pingedLanes;e=e.warmLanes;var d=l&134217727;return d!==0?(l=d&~o,l!==0?u=Nt(l):(f&=d,f!==0?u=Nt(f):t||(t=d&~e,t!==0&&(u=Nt(t))))):(d=l&~o,d!==0?u=Nt(d):f!==0?u=Nt(f):t||(t=l&~e,t!==0&&(u=Nt(t)))),u===0?0:a!==0&&a!==u&&(a&o)===0&&(o=u&-u,t=a&-a,o>=t||o===32&&(t&4194048)!==0)?a:u}function ju(e,a){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&a)===0}function Mh(e,a){switch(e){case 1:case 2:case 4:case 8:case 64:return a+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return a+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Rc(){var e=Ho;return Ho<<=1,(Ho&62914560)===0&&(Ho=4194304),e}function Ud(e){for(var a=[],t=0;31>t;t++)a.push(e);return a}function Yu(e,a){e.pendingLanes|=a,a!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function wh(e,a,t,l,u,o){var f=e.pendingLanes;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=t,e.entangledLanes&=t,e.errorRecoveryDisabledLanes&=t,e.shellSuspendCounter=0;var d=e.entanglements,i=e.expirationTimes,n=e.hiddenUpdates;for(t=f&~t;0<t;){var p=31-ea(t),m=1<<p;d[p]=0,i[p]=-1;var r=n[p];if(r!==null)for(n[p]=null,p=0;p<r.length;p++){var s=r[p];s!==null&&(s.lane&=-536870913)}t&=~m}l!==0&&qc(e,l,0),o!==0&&u===0&&e.tag!==0&&(e.suspendedLanes|=o&~(f&~a))}function qc(e,a,t){e.pendingLanes|=a,e.suspendedLanes&=~a;var l=31-ea(a);e.entangledLanes|=a,e.entanglements[l]=e.entanglements[l]|1073741824|t&261930}function Oc(e,a){var t=e.entangledLanes|=a;for(e=e.entanglements;t;){var l=31-ea(t),u=1<<l;u&a|e[l]&a&&(e[l]|=a),t&=~u}}function Uc(e,a){var t=a&-a;return t=(t&42)!==0?1:ri(t),(t&(e.suspendedLanes|a))!==0?0:t}function ri(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function si(e){return e&=-e,2<e?8<e?(e&134217727)!==0?32:268435456:8:2}function Ec(){var e=P.p;return e!==0?e:(e=window.event,e===void 0?32:fx(e.type))}function ts(e,a){var t=P.p;try{return P.p=e,a()}finally{P.p=t}}var Tt=Math.random().toString(36).slice(2),ke="__reactFiber$"+Tt,Qe="__reactProps$"+Tt,Xl="__reactContainer$"+Tt,Sn="__reactEvents$"+Tt,Dh="__reactListeners$"+Tt,Th="__reactHandles$"+Tt,ls="__reactResources$"+Tt,Zu="__reactMarker$"+Tt;function ci(e){delete e[ke],delete e[Qe],delete e[Sn],delete e[Dh],delete e[Th]}function hl(e){var a=e[ke];if(a)return a;for(var t=e.parentNode;t;){if(a=t[Xl]||t[ke]){if(t=a.alternate,a.child!==null||t!==null&&t.child!==null)for(e=sc(e);e!==null;){if(t=e[ke])return t;e=sc(e)}return a}e=t,t=e.parentNode}return null}function Pl(e){if(e=e[ke]||e[Xl]){var a=e.tag;if(a===5||a===6||a===13||a===31||a===26||a===27||a===3)return e}return null}function xu(e){var a=e.tag;if(a===5||a===26||a===27||a===6)return e.stateNode;throw Error(b(33))}function kl(e){var a=e[ls];return a||(a=e[ls]={hoistableStyles:new Map,hoistableScripts:new Map}),a}function ve(e){e[Zu]=!0}var Hc=new Set,Nc={};function Wt(e,a){ql(e,a),ql(e+"Capture",a)}function ql(e,a){for(Nc[e]=a,e=0;e<a.length;e++)Hc.add(a[e])}var Bh=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),us={},os={};function zh(e){return yn.call(os,e)?!0:yn.call(us,e)?!1:Bh.test(e)?os[e]=!0:(us[e]=!0,!1)}function $o(e,a,t){if(zh(a))if(t===null)e.removeAttribute(a);else{switch(typeof t){case"undefined":case"function":case"symbol":e.removeAttribute(a);return;case"boolean":var l=a.toLowerCase().slice(0,5);if(l!=="data-"&&l!=="aria-"){e.removeAttribute(a);return}}e.setAttribute(a,""+t)}}function No(e,a,t){if(t===null)e.removeAttribute(a);else{switch(typeof t){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(a);return}e.setAttribute(a,""+t)}}function Ua(e,a,t,l){if(l===null)e.removeAttribute(t);else{switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(t);return}e.setAttributeNS(a,t,""+l)}}function da(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function Gc(e){var a=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(a==="checkbox"||a==="radio")}function Rh(e,a,t){var l=Object.getOwnPropertyDescriptor(e.constructor.prototype,a);if(!e.hasOwnProperty(a)&&typeof l<"u"&&typeof l.get=="function"&&typeof l.set=="function"){var u=l.get,o=l.set;return Object.defineProperty(e,a,{configurable:!0,get:function(){return u.call(this)},set:function(f){t=""+f,o.call(this,f)}}),Object.defineProperty(e,a,{enumerable:l.enumerable}),{getValue:function(){return t},setValue:function(f){t=""+f},stopTracking:function(){e._valueTracker=null,delete e[a]}}}}function Cn(e){if(!e._valueTracker){var a=Gc(e)?"checked":"value";e._valueTracker=Rh(e,a,""+e[a])}}function Fc(e){if(!e)return!1;var a=e._valueTracker;if(!a)return!0;var t=a.getValue(),l="";return e&&(l=Gc(e)?e.checked?"true":"false":e.value),e=l,e!==t?(a.setValue(e),!0):!1}function yf(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}var qh=/[\n"\\]/g;function ra(e){return e.replace(qh,function(a){return"\\"+a.charCodeAt(0).toString(16)+" "})}function bn(e,a,t,l,u,o,f,d){e.name="",f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"?e.type=f:e.removeAttribute("type"),a!=null?f==="number"?(a===0&&e.value===""||e.value!=a)&&(e.value=""+da(a)):e.value!==""+da(a)&&(e.value=""+da(a)):f!=="submit"&&f!=="reset"||e.removeAttribute("value"),a!=null?vn(e,f,da(a)):t!=null?vn(e,f,da(t)):l!=null&&e.removeAttribute("value"),u==null&&o!=null&&(e.defaultChecked=!!o),u!=null&&(e.checked=u&&typeof u!="function"&&typeof u!="symbol"),d!=null&&typeof d!="function"&&typeof d!="symbol"&&typeof d!="boolean"?e.name=""+da(d):e.removeAttribute("name")}function _c(e,a,t,l,u,o,f,d){if(o!=null&&typeof o!="function"&&typeof o!="symbol"&&typeof o!="boolean"&&(e.type=o),a!=null||t!=null){if(!(o!=="submit"&&o!=="reset"||a!=null)){Cn(e);return}t=t!=null?""+da(t):"",a=a!=null?""+da(a):t,d||a===e.value||(e.value=a),e.defaultValue=a}l=l??u,l=typeof l!="function"&&typeof l!="symbol"&&!!l,e.checked=d?e.checked:!!l,e.defaultChecked=!!l,f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(e.name=f),Cn(e)}function vn(e,a,t){a==="number"&&yf(e.ownerDocument)===e||e.defaultValue===""+t||(e.defaultValue=""+t)}function Ml(e,a,t,l){if(e=e.options,a){a={};for(var u=0;u<t.length;u++)a["$"+t[u]]=!0;for(t=0;t<e.length;t++)u=a.hasOwnProperty("$"+e[t].value),e[t].selected!==u&&(e[t].selected=u),u&&l&&(e[t].defaultSelected=!0)}else{for(t=""+da(t),a=null,u=0;u<e.length;u++){if(e[u].value===t){e[u].selected=!0,l&&(e[u].defaultSelected=!0);return}a!==null||e[u].disabled||(a=e[u])}a!==null&&(a.selected=!0)}}function Vc(e,a,t){if(a!=null&&(a=""+da(a),a!==e.value&&(e.value=a),t==null)){e.defaultValue!==a&&(e.defaultValue=a);return}e.defaultValue=t!=null?""+da(t):""}function Xc(e,a,t,l){if(a==null){if(l!=null){if(t!=null)throw Error(b(92));if(mu(l)){if(1<l.length)throw Error(b(93));l=l[0]}t=l}t==null&&(t=""),a=t}t=da(a),e.defaultValue=t,l=e.textContent,l===t&&l!==""&&l!==null&&(e.value=l),Cn(e)}function Ol(e,a){if(a){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=a;return}}e.textContent=a}var Oh=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function fs(e,a,t){var l=a.indexOf("--")===0;t==null||typeof t=="boolean"||t===""?l?e.setProperty(a,""):a==="float"?e.cssFloat="":e[a]="":l?e.setProperty(a,t):typeof t!="number"||t===0||Oh.has(a)?a==="float"?e.cssFloat=t:e[a]=(""+t).trim():e[a]=t+"px"}function Pc(e,a,t){if(a!=null&&typeof a!="object")throw Error(b(62));if(e=e.style,t!=null){for(var l in t)!t.hasOwnProperty(l)||a!=null&&a.hasOwnProperty(l)||(l.indexOf("--")===0?e.setProperty(l,""):l==="float"?e.cssFloat="":e[l]="");for(var u in a)l=a[u],a.hasOwnProperty(u)&&t[u]!==l&&fs(e,u,l)}else for(var o in a)a.hasOwnProperty(o)&&fs(e,o,a[o])}function pi(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Uh=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),Eh=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function ef(e){return Eh.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function Xa(){}var In=null;function mi(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var gl=null,wl=null;function ds(e){var a=Pl(e);if(a&&(e=a.stateNode)){var t=e[Qe]||null;e:switch(e=a.stateNode,a.type){case"input":if(bn(e,t.value,t.defaultValue,t.defaultValue,t.checked,t.defaultChecked,t.type,t.name),a=t.name,t.type==="radio"&&a!=null){for(t=e;t.parentNode;)t=t.parentNode;for(t=t.querySelectorAll('input[name="'+ra(""+a)+'"][type="radio"]'),a=0;a<t.length;a++){var l=t[a];if(l!==e&&l.form===e.form){var u=l[Qe]||null;if(!u)throw Error(b(90));bn(l,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(a=0;a<t.length;a++)l=t[a],l.form===e.form&&Fc(l)}break e;case"textarea":Vc(e,t.value,t.defaultValue);break e;case"select":a=t.value,a!=null&&Ml(e,!!t.multiple,a,!1)}}}var Ed=!1;function Qc(e,a,t){if(Ed)return e(a,t);Ed=!0;try{var l=e(a);return l}finally{if(Ed=!1,(gl!==null||wl!==null)&&(td(),gl&&(a=gl,e=wl,wl=gl=null,ds(a),e)))for(a=0;a<e.length;a++)ds(e[a])}}function zu(e,a){var t=e.stateNode;if(t===null)return null;var l=t[Qe]||null;if(l===null)return null;t=l[a];e:switch(a){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(l=!l.disabled)||(e=e.type,l=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!l;break e;default:e=!1}if(e)return null;if(t&&typeof t!="function")throw Error(b(231,a,typeof t));return t}var Za=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),An=!1;if(Za)try{il={},Object.defineProperty(il,"passive",{get:function(){An=!0}}),window.addEventListener("test",il,il),window.removeEventListener("test",il,il)}catch{An=!1}var il,pt=null,xi=null,af=null;function jc(){if(af)return af;var e,a=xi,t=a.length,l,u="value"in pt?pt.value:pt.textContent,o=u.length;for(e=0;e<t&&a[e]===u[e];e++);var f=t-e;for(l=1;l<=f&&a[t-l]===u[o-l];l++);return af=u.slice(e,1<l?1-l:void 0)}function tf(e){var a=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&a===13&&(e=13)):e=a,e===10&&(e=13),32<=e||e===13?e:0}function Go(){return!0}function ns(){return!1}function je(e){function a(t,l,u,o,f){this._reactName=t,this._targetInst=u,this.type=l,this.nativeEvent=o,this.target=f,this.currentTarget=null;for(var d in e)e.hasOwnProperty(d)&&(t=e[d],this[d]=t?t(o):o[d]);return this.isDefaultPrevented=(o.defaultPrevented!=null?o.defaultPrevented:o.returnValue===!1)?Go:ns,this.isPropagationStopped=ns,this}return le(a.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=Go)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=Go)},persist:function(){},isPersistent:Go}),a}var $t={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Pf=je($t),Ku=le({},$t,{view:0,detail:0}),Hh=je(Ku),Hd,Nd,du,Qf=le({},Ku,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:hi,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==du&&(du&&e.type==="mousemove"?(Hd=e.screenX-du.screenX,Nd=e.screenY-du.screenY):Nd=Hd=0,du=e),Hd)},movementY:function(e){return"movementY"in e?e.movementY:Nd}}),is=je(Qf),Nh=le({},Qf,{dataTransfer:0}),Gh=je(Nh),Fh=le({},Ku,{relatedTarget:0}),Gd=je(Fh),_h=le({},$t,{animationName:0,elapsedTime:0,pseudoElement:0}),Vh=je(_h),Xh=le({},$t,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Ph=je(Xh),Qh=le({},$t,{data:0}),rs=je(Qh),jh={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Yh={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Zh={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Kh(e){var a=this.nativeEvent;return a.getModifierState?a.getModifierState(e):(e=Zh[e])?!!a[e]:!1}function hi(){return Kh}var Jh=le({},Ku,{key:function(e){if(e.key){var a=jh[e.key]||e.key;if(a!=="Unidentified")return a}return e.type==="keypress"?(e=tf(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Yh[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:hi,charCode:function(e){return e.type==="keypress"?tf(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?tf(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Wh=je(Jh),$h=le({},Qf,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),ss=je($h),eg=le({},Ku,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:hi}),ag=je(eg),tg=le({},$t,{propertyName:0,elapsedTime:0,pseudoElement:0}),lg=je(tg),ug=le({},Qf,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),og=je(ug),fg=le({},$t,{newState:0,oldState:0}),dg=je(fg),ng=[9,13,27,32],gi=Za&&"CompositionEvent"in window,Lu=null;Za&&"documentMode"in document&&(Lu=document.documentMode);var ig=Za&&"TextEvent"in window&&!Lu,Yc=Za&&(!gi||Lu&&8<Lu&&11>=Lu),cs=" ",ps=!1;function Zc(e,a){switch(e){case"keyup":return ng.indexOf(a.keyCode)!==-1;case"keydown":return a.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Kc(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var Ll=!1;function rg(e,a){switch(e){case"compositionend":return Kc(a);case"keypress":return a.which!==32?null:(ps=!0,cs);case"textInput":return e=a.data,e===cs&&ps?null:e;default:return null}}function sg(e,a){if(Ll)return e==="compositionend"||!gi&&Zc(e,a)?(e=jc(),af=xi=pt=null,Ll=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(a.ctrlKey||a.altKey||a.metaKey)||a.ctrlKey&&a.altKey){if(a.char&&1<a.char.length)return a.char;if(a.which)return String.fromCharCode(a.which)}return null;case"compositionend":return Yc&&a.locale!=="ko"?null:a.data;default:return null}}var cg={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function ms(e){var a=e&&e.nodeName&&e.nodeName.toLowerCase();return a==="input"?!!cg[e.type]:a==="textarea"}function Jc(e,a,t,l){gl?wl?wl.push(l):wl=[l]:gl=l,a=Ef(a,"onChange"),0<a.length&&(t=new Pf("onChange","change",null,t,l),e.push({event:t,listeners:a}))}var yu=null,Ru=null;function pg(e){Qm(e,0)}function jf(e){var a=xu(e);if(Fc(a))return e}function xs(e,a){if(e==="change")return a}var Wc=!1;Za&&(Za?(_o="oninput"in document,_o||(Fd=document.createElement("div"),Fd.setAttribute("oninput","return;"),_o=typeof Fd.oninput=="function"),Fo=_o):Fo=!1,Wc=Fo&&(!document.documentMode||9<document.documentMode));var Fo,_o,Fd;function hs(){yu&&(yu.detachEvent("onpropertychange",$c),Ru=yu=null)}function $c(e){if(e.propertyName==="value"&&jf(Ru)){var a=[];Jc(a,Ru,e,mi(e)),Qc(pg,a)}}function mg(e,a,t){e==="focusin"?(hs(),yu=a,Ru=t,yu.attachEvent("onpropertychange",$c)):e==="focusout"&&hs()}function xg(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return jf(Ru)}function hg(e,a){if(e==="click")return jf(a)}function gg(e,a){if(e==="input"||e==="change")return jf(a)}function Lg(e,a){return e===a&&(e!==0||1/e===1/a)||e!==e&&a!==a}var ta=typeof Object.is=="function"?Object.is:Lg;function qu(e,a){if(ta(e,a))return!0;if(typeof e!="object"||e===null||typeof a!="object"||a===null)return!1;var t=Object.keys(e),l=Object.keys(a);if(t.length!==l.length)return!1;for(l=0;l<t.length;l++){var u=t[l];if(!yn.call(a,u)||!ta(e[u],a[u]))return!1}return!0}function gs(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Ls(e,a){var t=gs(e);e=0;for(var l;t;){if(t.nodeType===3){if(l=e+t.textContent.length,e<=a&&l>=a)return{node:t,offset:a-e};e=l}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=gs(t)}}function ep(e,a){return e&&a?e===a?!0:e&&e.nodeType===3?!1:a&&a.nodeType===3?ep(e,a.parentNode):"contains"in e?e.contains(a):e.compareDocumentPosition?!!(e.compareDocumentPosition(a)&16):!1:!1}function ap(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var a=yf(e.document);a instanceof e.HTMLIFrameElement;){try{var t=typeof a.contentWindow.location.href=="string"}catch{t=!1}if(t)e=a.contentWindow;else break;a=yf(e.document)}return a}function Li(e){var a=e&&e.nodeName&&e.nodeName.toLowerCase();return a&&(a==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||a==="textarea"||e.contentEditable==="true")}var yg=Za&&"documentMode"in document&&11>=document.documentMode,yl=null,kn=null,Su=null,Mn=!1;function ys(e,a,t){var l=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;Mn||yl==null||yl!==yf(l)||(l=yl,"selectionStart"in l&&Li(l)?l={start:l.selectionStart,end:l.selectionEnd}:(l=(l.ownerDocument&&l.ownerDocument.defaultView||window).getSelection(),l={anchorNode:l.anchorNode,anchorOffset:l.anchorOffset,focusNode:l.focusNode,focusOffset:l.focusOffset}),Su&&qu(Su,l)||(Su=l,l=Ef(kn,"onSelect"),0<l.length&&(a=new Pf("onSelect","select",null,a,t),e.push({event:a,listeners:l}),a.target=yl)))}function Et(e,a){var t={};return t[e.toLowerCase()]=a.toLowerCase(),t["Webkit"+e]="webkit"+a,t["Moz"+e]="moz"+a,t}var Sl={animationend:Et("Animation","AnimationEnd"),animationiteration:Et("Animation","AnimationIteration"),animationstart:Et("Animation","AnimationStart"),transitionrun:Et("Transition","TransitionRun"),transitionstart:Et("Transition","TransitionStart"),transitioncancel:Et("Transition","TransitionCancel"),transitionend:Et("Transition","TransitionEnd")},_d={},tp={};Za&&(tp=document.createElement("div").style,"AnimationEvent"in window||(delete Sl.animationend.animation,delete Sl.animationiteration.animation,delete Sl.animationstart.animation),"TransitionEvent"in window||delete Sl.transitionend.transition);function el(e){if(_d[e])return _d[e];if(!Sl[e])return e;var a=Sl[e],t;for(t in a)if(a.hasOwnProperty(t)&&t in tp)return _d[e]=a[t];return e}var lp=el("animationend"),up=el("animationiteration"),op=el("animationstart"),Sg=el("transitionrun"),Cg=el("transitionstart"),bg=el("transitioncancel"),fp=el("transitionend"),dp=new Map,wn="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");wn.push("scrollEnd");function Sa(e,a){dp.set(e,a),Wt(a,[e])}var Sf=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var a=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(a))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},fa=[],Cl=0,yi=0;function Yf(){for(var e=Cl,a=yi=Cl=0;a<e;){var t=fa[a];fa[a++]=null;var l=fa[a];fa[a++]=null;var u=fa[a];fa[a++]=null;var o=fa[a];if(fa[a++]=null,l!==null&&u!==null){var f=l.pending;f===null?u.next=u:(u.next=f.next,f.next=u),l.pending=u}o!==0&&np(t,u,o)}}function Zf(e,a,t,l){fa[Cl++]=e,fa[Cl++]=a,fa[Cl++]=t,fa[Cl++]=l,yi|=l,e.lanes|=l,e=e.alternate,e!==null&&(e.lanes|=l)}function Si(e,a,t,l){return Zf(e,a,t,l),Cf(e)}function al(e,a){return Zf(e,null,null,a),Cf(e)}function np(e,a,t){e.lanes|=t;var l=e.alternate;l!==null&&(l.lanes|=t);for(var u=!1,o=e.return;o!==null;)o.childLanes|=t,l=o.alternate,l!==null&&(l.childLanes|=t),o.tag===22&&(e=o.stateNode,e===null||e._visibility&1||(u=!0)),e=o,o=o.return;return e.tag===3?(o=e.stateNode,u&&a!==null&&(u=31-ea(t),e=o.hiddenUpdates,l=e[u],l===null?e[u]=[a]:l.push(a),a.lane=t|536870912),o):null}function Cf(e){if(50<Du)throw Du=0,Zn=null,Error(b(185));for(var a=e.return;a!==null;)e=a,a=e.return;return e.tag===3?e.stateNode:null}var bl={};function vg(e,a,t,l){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=a,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=l,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Ke(e,a,t,l){return new vg(e,a,t,l)}function Ci(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Qa(e,a){var t=e.alternate;return t===null?(t=Ke(e.tag,a,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=a,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&65011712,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,a=e.dependencies,t.dependencies=a===null?null:{lanes:a.lanes,firstContext:a.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t.refCleanup=e.refCleanup,t}function ip(e,a){e.flags&=65011714;var t=e.alternate;return t===null?(e.childLanes=0,e.lanes=a,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=t.childLanes,e.lanes=t.lanes,e.child=t.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=t.memoizedProps,e.memoizedState=t.memoizedState,e.updateQueue=t.updateQueue,e.type=t.type,a=t.dependencies,e.dependencies=a===null?null:{lanes:a.lanes,firstContext:a.firstContext}),e}function lf(e,a,t,l,u,o){var f=0;if(l=e,typeof e=="function")Ci(e)&&(f=1);else if(typeof e=="string")f=k1(e,t,Ba.current)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(e){case xn:return e=Ke(31,t,a,u),e.elementType=xn,e.lanes=o,e;case ml:return Vt(t.children,u,o,a);case wc:f=8,u|=24;break;case cn:return e=Ke(12,t,a,u|2),e.elementType=cn,e.lanes=o,e;case pn:return e=Ke(13,t,a,u),e.elementType=pn,e.lanes=o,e;case mn:return e=Ke(19,t,a,u),e.elementType=mn,e.lanes=o,e;default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case Va:f=10;break e;case Dc:f=9;break e;case di:f=11;break e;case ni:f=14;break e;case ft:f=16,l=null;break e}f=29,t=Error(b(130,e===null?"null":typeof e,"")),l=null}return a=Ke(f,t,a,u),a.elementType=e,a.type=l,a.lanes=o,a}function Vt(e,a,t,l){return e=Ke(7,e,l,a),e.lanes=t,e}function Vd(e,a,t){return e=Ke(6,e,null,a),e.lanes=t,e}function rp(e){var a=Ke(18,null,null,0);return a.stateNode=e,a}function Xd(e,a,t){return a=Ke(4,e.children!==null?e.children:[],e.key,a),a.lanes=t,a.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},a}var Ss=new WeakMap;function sa(e,a){if(typeof e=="object"&&e!==null){var t=Ss.get(e);return t!==void 0?t:(a={value:e,source:a,stack:as(a)},Ss.set(e,a),a)}return{value:e,source:a,stack:as(a)}}var vl=[],Il=0,bf=null,Ou=0,na=[],ia=0,kt=null,wa=1,Da="";function Fa(e,a){vl[Il++]=Ou,vl[Il++]=bf,bf=e,Ou=a}function sp(e,a,t){na[ia++]=wa,na[ia++]=Da,na[ia++]=kt,kt=e;var l=wa;e=Da;var u=32-ea(l)-1;l&=~(1<<u),t+=1;var o=32-ea(a)+u;if(30<o){var f=u-u%5;o=(l&(1<<f)-1).toString(32),l>>=f,u-=f,wa=1<<32-ea(a)+u|t<<u|l,Da=o+e}else wa=1<<o|t<<u|l,Da=e}function bi(e){e.return!==null&&(Fa(e,1),sp(e,1,0))}function vi(e){for(;e===bf;)bf=vl[--Il],vl[Il]=null,Ou=vl[--Il],vl[Il]=null;for(;e===kt;)kt=na[--ia],na[ia]=null,Da=na[--ia],na[ia]=null,wa=na[--ia],na[ia]=null}function cp(e,a){na[ia++]=wa,na[ia++]=Da,na[ia++]=kt,wa=a.id,Da=a.overflow,kt=e}var Me=null,te=null,V=!1,Lt=null,ca=!1,Dn=Error(b(519));function Mt(e){var a=Error(b(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Uu(sa(a,e)),Dn}function Cs(e){var a=e.stateNode,t=e.type,l=e.memoizedProps;switch(a[ke]=e,a[Qe]=l,t){case"dialog":G("cancel",a),G("close",a);break;case"iframe":case"object":case"embed":G("load",a);break;case"video":case"audio":for(t=0;t<Gu.length;t++)G(Gu[t],a);break;case"source":G("error",a);break;case"img":case"image":case"link":G("error",a),G("load",a);break;case"details":G("toggle",a);break;case"input":G("invalid",a),_c(a,l.value,l.defaultValue,l.checked,l.defaultChecked,l.type,l.name,!0);break;case"select":G("invalid",a);break;case"textarea":G("invalid",a),Xc(a,l.value,l.defaultValue,l.children)}t=l.children,typeof t!="string"&&typeof t!="number"&&typeof t!="bigint"||a.textContent===""+t||l.suppressHydrationWarning===!0||Ym(a.textContent,t)?(l.popover!=null&&(G("beforetoggle",a),G("toggle",a)),l.onScroll!=null&&G("scroll",a),l.onScrollEnd!=null&&G("scrollend",a),l.onClick!=null&&(a.onclick=Xa),a=!0):a=!1,a||Mt(e,!0)}function bs(e){for(Me=e.return;Me;)switch(Me.tag){case 5:case 31:case 13:ca=!1;return;case 27:case 3:ca=!0;return;default:Me=Me.return}}function rl(e){if(e!==Me)return!1;if(!V)return bs(e),V=!0,!1;var a=e.tag,t;if((t=a!==3&&a!==27)&&((t=a===5)&&(t=e.type,t=!(t!=="form"&&t!=="button")||ei(e.type,e.memoizedProps)),t=!t),t&&te&&Mt(e),bs(e),a===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(b(317));te=rc(e)}else if(a===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(b(317));te=rc(e)}else a===27?(a=te,Bt(e.type)?(e=ui,ui=null,te=e):te=a):te=Me?ma(e.stateNode.nextSibling):null;return!0}function jt(){te=Me=null,V=!1}function Pd(){var e=Lt;return e!==null&&(Xe===null?Xe=e:Xe.push.apply(Xe,e),Lt=null),e}function Uu(e){Lt===null?Lt=[e]:Lt.push(e)}var Tn=za(null),tl=null,Pa=null;function nt(e,a,t){$(Tn,a._currentValue),a._currentValue=t}function ja(e){e._currentValue=Tn.current,Ie(Tn)}function Bn(e,a,t){for(;e!==null;){var l=e.alternate;if((e.childLanes&a)!==a?(e.childLanes|=a,l!==null&&(l.childLanes|=a)):l!==null&&(l.childLanes&a)!==a&&(l.childLanes|=a),e===t)break;e=e.return}}function zn(e,a,t,l){var u=e.child;for(u!==null&&(u.return=e);u!==null;){var o=u.dependencies;if(o!==null){var f=u.child;o=o.firstContext;e:for(;o!==null;){var d=o;o=u;for(var i=0;i<a.length;i++)if(d.context===a[i]){o.lanes|=t,d=o.alternate,d!==null&&(d.lanes|=t),Bn(o.return,t,e),l||(f=null);break e}o=d.next}}else if(u.tag===18){if(f=u.return,f===null)throw Error(b(341));f.lanes|=t,o=f.alternate,o!==null&&(o.lanes|=t),Bn(f,t,e),f=null}else f=u.child;if(f!==null)f.return=u;else for(f=u;f!==null;){if(f===e){f=null;break}if(u=f.sibling,u!==null){u.return=f.return,f=u;break}f=f.return}u=f}}function Ql(e,a,t,l){e=null;for(var u=a,o=!1;u!==null;){if(!o){if((u.flags&524288)!==0)o=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var f=u.alternate;if(f===null)throw Error(b(387));if(f=f.memoizedProps,f!==null){var d=u.type;ta(u.pendingProps.value,f.value)||(e!==null?e.push(d):e=[d])}}else if(u===xf.current){if(f=u.alternate,f===null)throw Error(b(387));f.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(e!==null?e.push(_u):e=[_u])}u=u.return}e!==null&&zn(a,e,t,l),a.flags|=262144}function vf(e){for(e=e.firstContext;e!==null;){if(!ta(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Yt(e){tl=e,Pa=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function we(e){return pp(tl,e)}function Vo(e,a){return tl===null&&Yt(e),pp(e,a)}function pp(e,a){var t=a._currentValue;if(a={context:a,memoizedValue:t,next:null},Pa===null){if(e===null)throw Error(b(308));Pa=a,e.dependencies={lanes:0,firstContext:a},e.flags|=524288}else Pa=Pa.next=a;return t}var Ig=typeof AbortController<"u"?AbortController:function(){var e=[],a=this.signal={aborted:!1,addEventListener:function(t,l){e.push(l)}};this.abort=function(){a.aborted=!0,e.forEach(function(t){return t()})}},Ag=ye.unstable_scheduleCallback,kg=ye.unstable_NormalPriority,xe={$$typeof:Va,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function Ii(){return{controller:new Ig,data:new Map,refCount:0}}function Ju(e){e.refCount--,e.refCount===0&&Ag(kg,function(){e.controller.abort()})}var Cu=null,Rn=0,Ul=0,Dl=null;function Mg(e,a){if(Cu===null){var t=Cu=[];Rn=0,Ul=Zi(),Dl={status:"pending",value:void 0,then:function(l){t.push(l)}}}return Rn++,a.then(vs,vs),a}function vs(){if(--Rn===0&&Cu!==null){Dl!==null&&(Dl.status="fulfilled");var e=Cu;Cu=null,Ul=0,Dl=null;for(var a=0;a<e.length;a++)(0,e[a])()}}function wg(e,a){var t=[],l={status:"pending",value:null,reason:null,then:function(u){t.push(u)}};return e.then(function(){l.status="fulfilled",l.value=a;for(var u=0;u<t.length;u++)(0,t[u])(a)},function(u){for(l.status="rejected",l.reason=u,u=0;u<t.length;u++)(0,t[u])(void 0)}),l}var Is=O.S;O.S=function(e,a){Mm=We(),typeof a=="object"&&a!==null&&typeof a.then=="function"&&Mg(e,a),Is!==null&&Is(e,a)};var Xt=za(null);function Ai(){var e=Xt.current;return e!==null?e:W.pooledCache}function uf(e,a){a===null?$(Xt,Xt.current):$(Xt,a.pool)}function mp(){var e=Ai();return e===null?null:{parent:xe._currentValue,pool:e}}var jl=Error(b(460)),ki=Error(b(474)),Kf=Error(b(542)),If={then:function(){}};function As(e){return e=e.status,e==="fulfilled"||e==="rejected"}function xp(e,a,t){switch(t=e[t],t===void 0?e.push(a):t!==a&&(a.then(Xa,Xa),a=t),a.status){case"fulfilled":return a.value;case"rejected":throw e=a.reason,Ms(e),e;default:if(typeof a.status=="string")a.then(Xa,Xa);else{if(e=W,e!==null&&100<e.shellSuspendCounter)throw Error(b(482));e=a,e.status="pending",e.then(function(l){if(a.status==="pending"){var u=a;u.status="fulfilled",u.value=l}},function(l){if(a.status==="pending"){var u=a;u.status="rejected",u.reason=l}})}switch(a.status){case"fulfilled":return a.value;case"rejected":throw e=a.reason,Ms(e),e}throw Pt=a,jl}}function Gt(e){try{var a=e._init;return a(e._payload)}catch(t){throw t!==null&&typeof t=="object"&&typeof t.then=="function"?(Pt=t,jl):t}}var Pt=null;function ks(){if(Pt===null)throw Error(b(459));var e=Pt;return Pt=null,e}function Ms(e){if(e===jl||e===Kf)throw Error(b(483))}var Tl=null,Eu=0;function Xo(e){var a=Eu;return Eu+=1,Tl===null&&(Tl=[]),xp(Tl,e,a)}function nu(e,a){a=a.props.ref,e.ref=a!==void 0?a:null}function Po(e,a){throw a.$$typeof===mh?Error(b(525)):(e=Object.prototype.toString.call(a),Error(b(31,e==="[object Object]"?"object with keys {"+Object.keys(a).join(", ")+"}":e)))}function hp(e){function a(x,c){if(e){var h=x.deletions;h===null?(x.deletions=[c],x.flags|=16):h.push(c)}}function t(x,c){if(!e)return null;for(;c!==null;)a(x,c),c=c.sibling;return null}function l(x){for(var c=new Map;x!==null;)x.key!==null?c.set(x.key,x):c.set(x.index,x),x=x.sibling;return c}function u(x,c){return x=Qa(x,c),x.index=0,x.sibling=null,x}function o(x,c,h){return x.index=h,e?(h=x.alternate,h!==null?(h=h.index,h<c?(x.flags|=67108866,c):h):(x.flags|=67108866,c)):(x.flags|=1048576,c)}function f(x){return e&&x.alternate===null&&(x.flags|=67108866),x}function d(x,c,h,g){return c===null||c.tag!==6?(c=Vd(h,x.mode,g),c.return=x,c):(c=u(c,h),c.return=x,c)}function i(x,c,h,g){var C=h.type;return C===ml?p(x,c,h.props.children,g,h.key):c!==null&&(c.elementType===C||typeof C=="object"&&C!==null&&C.$$typeof===ft&&Gt(C)===c.type)?(c=u(c,h.props),nu(c,h),c.return=x,c):(c=lf(h.type,h.key,h.props,null,x.mode,g),nu(c,h),c.return=x,c)}function n(x,c,h,g){return c===null||c.tag!==4||c.stateNode.containerInfo!==h.containerInfo||c.stateNode.implementation!==h.implementation?(c=Xd(h,x.mode,g),c.return=x,c):(c=u(c,h.children||[]),c.return=x,c)}function p(x,c,h,g,C){return c===null||c.tag!==7?(c=Vt(h,x.mode,g,C),c.return=x,c):(c=u(c,h),c.return=x,c)}function m(x,c,h){if(typeof c=="string"&&c!==""||typeof c=="number"||typeof c=="bigint")return c=Vd(""+c,x.mode,h),c.return=x,c;if(typeof c=="object"&&c!==null){switch(c.$$typeof){case Oo:return h=lf(c.type,c.key,c.props,null,x.mode,h),nu(h,c),h.return=x,h;case pu:return c=Xd(c,x.mode,h),c.return=x,c;case ft:return c=Gt(c),m(x,c,h)}if(mu(c)||fu(c))return c=Vt(c,x.mode,h,null),c.return=x,c;if(typeof c.then=="function")return m(x,Xo(c),h);if(c.$$typeof===Va)return m(x,Vo(x,c),h);Po(x,c)}return null}function r(x,c,h,g){var C=c!==null?c.key:null;if(typeof h=="string"&&h!==""||typeof h=="number"||typeof h=="bigint")return C!==null?null:d(x,c,""+h,g);if(typeof h=="object"&&h!==null){switch(h.$$typeof){case Oo:return h.key===C?i(x,c,h,g):null;case pu:return h.key===C?n(x,c,h,g):null;case ft:return h=Gt(h),r(x,c,h,g)}if(mu(h)||fu(h))return C!==null?null:p(x,c,h,g,null);if(typeof h.then=="function")return r(x,c,Xo(h),g);if(h.$$typeof===Va)return r(x,c,Vo(x,h),g);Po(x,h)}return null}function s(x,c,h,g,C){if(typeof g=="string"&&g!==""||typeof g=="number"||typeof g=="bigint")return x=x.get(h)||null,d(c,x,""+g,C);if(typeof g=="object"&&g!==null){switch(g.$$typeof){case Oo:return x=x.get(g.key===null?h:g.key)||null,i(c,x,g,C);case pu:return x=x.get(g.key===null?h:g.key)||null,n(c,x,g,C);case ft:return g=Gt(g),s(x,c,h,g,C)}if(mu(g)||fu(g))return x=x.get(h)||null,p(c,x,g,C,null);if(typeof g.then=="function")return s(x,c,h,Xo(g),C);if(g.$$typeof===Va)return s(x,c,h,Vo(c,g),C);Po(c,g)}return null}function L(x,c,h,g){for(var C=null,w=null,M=c,k=c=0,A=null;M!==null&&k<h.length;k++){M.index>k?(A=M,M=null):A=M.sibling;var B=r(x,M,h[k],g);if(B===null){M===null&&(M=A);break}e&&M&&B.alternate===null&&a(x,M),c=o(B,c,k),w===null?C=B:w.sibling=B,w=B,M=A}if(k===h.length)return t(x,M),V&&Fa(x,k),C;if(M===null){for(;k<h.length;k++)M=m(x,h[k],g),M!==null&&(c=o(M,c,k),w===null?C=M:w.sibling=M,w=M);return V&&Fa(x,k),C}for(M=l(M);k<h.length;k++)A=s(M,x,k,h[k],g),A!==null&&(e&&A.alternate!==null&&M.delete(A.key===null?k:A.key),c=o(A,c,k),w===null?C=A:w.sibling=A,w=A);return e&&M.forEach(function(ce){return a(x,ce)}),V&&Fa(x,k),C}function S(x,c,h,g){if(h==null)throw Error(b(151));for(var C=null,w=null,M=c,k=c=0,A=null,B=h.next();M!==null&&!B.done;k++,B=h.next()){M.index>k?(A=M,M=null):A=M.sibling;var ce=r(x,M,B.value,g);if(ce===null){M===null&&(M=A);break}e&&M&&ce.alternate===null&&a(x,M),c=o(ce,c,k),w===null?C=ce:w.sibling=ce,w=ce,M=A}if(B.done)return t(x,M),V&&Fa(x,k),C;if(M===null){for(;!B.done;k++,B=h.next())B=m(x,B.value,g),B!==null&&(c=o(B,c,k),w===null?C=B:w.sibling=B,w=B);return V&&Fa(x,k),C}for(M=l(M);!B.done;k++,B=h.next())B=s(M,x,k,B.value,g),B!==null&&(e&&B.alternate!==null&&M.delete(B.key===null?k:B.key),c=o(B,c,k),w===null?C=B:w.sibling=B,w=B);return e&&M.forEach(function(He){return a(x,He)}),V&&Fa(x,k),C}function T(x,c,h,g){if(typeof h=="object"&&h!==null&&h.type===ml&&h.key===null&&(h=h.props.children),typeof h=="object"&&h!==null){switch(h.$$typeof){case Oo:e:{for(var C=h.key;c!==null;){if(c.key===C){if(C=h.type,C===ml){if(c.tag===7){t(x,c.sibling),g=u(c,h.props.children),g.return=x,x=g;break e}}else if(c.elementType===C||typeof C=="object"&&C!==null&&C.$$typeof===ft&&Gt(C)===c.type){t(x,c.sibling),g=u(c,h.props),nu(g,h),g.return=x,x=g;break e}t(x,c);break}else a(x,c);c=c.sibling}h.type===ml?(g=Vt(h.props.children,x.mode,g,h.key),g.return=x,x=g):(g=lf(h.type,h.key,h.props,null,x.mode,g),nu(g,h),g.return=x,x=g)}return f(x);case pu:e:{for(C=h.key;c!==null;){if(c.key===C)if(c.tag===4&&c.stateNode.containerInfo===h.containerInfo&&c.stateNode.implementation===h.implementation){t(x,c.sibling),g=u(c,h.children||[]),g.return=x,x=g;break e}else{t(x,c);break}else a(x,c);c=c.sibling}g=Xd(h,x.mode,g),g.return=x,x=g}return f(x);case ft:return h=Gt(h),T(x,c,h,g)}if(mu(h))return L(x,c,h,g);if(fu(h)){if(C=fu(h),typeof C!="function")throw Error(b(150));return h=C.call(h),S(x,c,h,g)}if(typeof h.then=="function")return T(x,c,Xo(h),g);if(h.$$typeof===Va)return T(x,c,Vo(x,h),g);Po(x,h)}return typeof h=="string"&&h!==""||typeof h=="number"||typeof h=="bigint"?(h=""+h,c!==null&&c.tag===6?(t(x,c.sibling),g=u(c,h),g.return=x,x=g):(t(x,c),g=Vd(h,x.mode,g),g.return=x,x=g),f(x)):t(x,c)}return function(x,c,h,g){try{Eu=0;var C=T(x,c,h,g);return Tl=null,C}catch(M){if(M===jl||M===Kf)throw M;var w=Ke(29,M,null,x.mode);return w.lanes=g,w.return=x,w}}}var Zt=hp(!0),gp=hp(!1),dt=!1;function Mi(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function qn(e,a){e=e.updateQueue,a.updateQueue===e&&(a.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function yt(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function St(e,a,t){var l=e.updateQueue;if(l===null)return null;if(l=l.shared,(X&2)!==0){var u=l.pending;return u===null?a.next=a:(a.next=u.next,u.next=a),l.pending=a,a=Cf(e),np(e,null,t),a}return Zf(e,l,a,t),Cf(e)}function bu(e,a,t){if(a=a.updateQueue,a!==null&&(a=a.shared,(t&4194048)!==0)){var l=a.lanes;l&=e.pendingLanes,t|=l,a.lanes=t,Oc(e,t)}}function Qd(e,a){var t=e.updateQueue,l=e.alternate;if(l!==null&&(l=l.updateQueue,t===l)){var u=null,o=null;if(t=t.firstBaseUpdate,t!==null){do{var f={lane:t.lane,tag:t.tag,payload:t.payload,callback:null,next:null};o===null?u=o=f:o=o.next=f,t=t.next}while(t!==null);o===null?u=o=a:o=o.next=a}else u=o=a;t={baseState:l.baseState,firstBaseUpdate:u,lastBaseUpdate:o,shared:l.shared,callbacks:l.callbacks},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=a:e.next=a,t.lastBaseUpdate=a}var On=!1;function vu(){if(On){var e=Dl;if(e!==null)throw e}}function Iu(e,a,t,l){On=!1;var u=e.updateQueue;dt=!1;var o=u.firstBaseUpdate,f=u.lastBaseUpdate,d=u.shared.pending;if(d!==null){u.shared.pending=null;var i=d,n=i.next;i.next=null,f===null?o=n:f.next=n,f=i;var p=e.alternate;p!==null&&(p=p.updateQueue,d=p.lastBaseUpdate,d!==f&&(d===null?p.firstBaseUpdate=n:d.next=n,p.lastBaseUpdate=i))}if(o!==null){var m=u.baseState;f=0,p=n=i=null,d=o;do{var r=d.lane&-536870913,s=r!==d.lane;if(s?(_&r)===r:(l&r)===r){r!==0&&r===Ul&&(On=!0),p!==null&&(p=p.next={lane:0,tag:d.tag,payload:d.payload,callback:null,next:null});e:{var L=e,S=d;r=a;var T=t;switch(S.tag){case 1:if(L=S.payload,typeof L=="function"){m=L.call(T,m,r);break e}m=L;break e;case 3:L.flags=L.flags&-65537|128;case 0:if(L=S.payload,r=typeof L=="function"?L.call(T,m,r):L,r==null)break e;m=le({},m,r);break e;case 2:dt=!0}}r=d.callback,r!==null&&(e.flags|=64,s&&(e.flags|=8192),s=u.callbacks,s===null?u.callbacks=[r]:s.push(r))}else s={lane:r,tag:d.tag,payload:d.payload,callback:d.callback,next:null},p===null?(n=p=s,i=m):p=p.next=s,f|=r;if(d=d.next,d===null){if(d=u.shared.pending,d===null)break;s=d,d=s.next,s.next=null,u.lastBaseUpdate=s,u.shared.pending=null}}while(!0);p===null&&(i=m),u.baseState=i,u.firstBaseUpdate=n,u.lastBaseUpdate=p,o===null&&(u.shared.lanes=0),Dt|=f,e.lanes=f,e.memoizedState=m}}function Lp(e,a){if(typeof e!="function")throw Error(b(191,e));e.call(a)}function yp(e,a){var t=e.callbacks;if(t!==null)for(e.callbacks=null,e=0;e<t.length;e++)Lp(t[e],a)}var El=za(null),Af=za(0);function ws(e,a){e=$a,$(Af,e),$(El,a),$a=e|a.baseLanes}function Un(){$(Af,$a),$(El,El.current)}function wi(){$a=Af.current,Ie(El),Ie(Af)}var la=za(null),pa=null;function it(e){var a=e.alternate;$(ie,ie.current&1),$(la,e),pa===null&&(a===null||El.current!==null||a.memoizedState!==null)&&(pa=e)}function En(e){$(ie,ie.current),$(la,e),pa===null&&(pa=e)}function Sp(e){e.tag===22?($(ie,ie.current),$(la,e),pa===null&&(pa=e)):rt(e)}function rt(){$(ie,ie.current),$(la,la.current)}function Ze(e){Ie(la),pa===e&&(pa=null),Ie(ie)}var ie=za(0);function kf(e){for(var a=e;a!==null;){if(a.tag===13){var t=a.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||ti(t)||li(t)))return a}else if(a.tag===19&&(a.memoizedProps.revealOrder==="forwards"||a.memoizedProps.revealOrder==="backwards"||a.memoizedProps.revealOrder==="unstable_legacy-backwards"||a.memoizedProps.revealOrder==="together")){if((a.flags&128)!==0)return a}else if(a.child!==null){a.child.return=a,a=a.child;continue}if(a===e)break;for(;a.sibling===null;){if(a.return===null||a.return===e)return null;a=a.return}a.sibling.return=a.return,a=a.sibling}return null}var Ka=0,H=null,J=null,pe=null,Mf=!1,Bl=!1,Kt=!1,wf=0,Hu=0,zl=null,Dg=0;function de(){throw Error(b(321))}function Di(e,a){if(a===null)return!1;for(var t=0;t<a.length&&t<e.length;t++)if(!ta(e[t],a[t]))return!1;return!0}function Ti(e,a,t,l,u,o){return Ka=o,H=a,a.memoizedState=null,a.updateQueue=null,a.lanes=0,O.H=e===null||e.memoizedState===null?Jp:Fi,Kt=!1,o=t(l,u),Kt=!1,Bl&&(o=bp(a,t,l,u)),Cp(e),o}function Cp(e){O.H=Nu;var a=J!==null&&J.next!==null;if(Ka=0,pe=J=H=null,Mf=!1,Hu=0,zl=null,a)throw Error(b(300));e===null||he||(e=e.dependencies,e!==null&&vf(e)&&(he=!0))}function bp(e,a,t,l){H=e;var u=0;do{if(Bl&&(zl=null),Hu=0,Bl=!1,25<=u)throw Error(b(301));if(u+=1,pe=J=null,e.updateQueue!=null){var o=e.updateQueue;o.lastEffect=null,o.events=null,o.stores=null,o.memoCache!=null&&(o.memoCache.index=0)}O.H=Wp,o=a(t,l)}while(Bl);return o}function Tg(){var e=O.H,a=e.useState()[0];return a=typeof a.then=="function"?Wu(a):a,e=e.useState()[0],(J!==null?J.memoizedState:null)!==e&&(H.flags|=1024),a}function Bi(){var e=wf!==0;return wf=0,e}function zi(e,a,t){a.updateQueue=e.updateQueue,a.flags&=-2053,e.lanes&=~t}function Ri(e){if(Mf){for(e=e.memoizedState;e!==null;){var a=e.queue;a!==null&&(a.pending=null),e=e.next}Mf=!1}Ka=0,pe=J=H=null,Bl=!1,Hu=wf=0,zl=null}function Ue(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return pe===null?H.memoizedState=pe=e:pe=pe.next=e,pe}function re(){if(J===null){var e=H.alternate;e=e!==null?e.memoizedState:null}else e=J.next;var a=pe===null?H.memoizedState:pe.next;if(a!==null)pe=a,J=e;else{if(e===null)throw H.alternate===null?Error(b(467)):Error(b(310));J=e,e={memoizedState:J.memoizedState,baseState:J.baseState,baseQueue:J.baseQueue,queue:J.queue,next:null},pe===null?H.memoizedState=pe=e:pe=pe.next=e}return pe}function Jf(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Wu(e){var a=Hu;return Hu+=1,zl===null&&(zl=[]),e=xp(zl,e,a),a=H,(pe===null?a.memoizedState:pe.next)===null&&(a=a.alternate,O.H=a===null||a.memoizedState===null?Jp:Fi),e}function Wf(e){if(e!==null&&typeof e=="object"){if(typeof e.then=="function")return Wu(e);if(e.$$typeof===Va)return we(e)}throw Error(b(438,String(e)))}function qi(e){var a=null,t=H.updateQueue;if(t!==null&&(a=t.memoCache),a==null){var l=H.alternate;l!==null&&(l=l.updateQueue,l!==null&&(l=l.memoCache,l!=null&&(a={data:l.data.map(function(u){return u.slice()}),index:0})))}if(a==null&&(a={data:[],index:0}),t===null&&(t=Jf(),H.updateQueue=t),t.memoCache=a,t=a.data[a.index],t===void 0)for(t=a.data[a.index]=Array(e),l=0;l<e;l++)t[l]=xh;return a.index++,t}function Ja(e,a){return typeof a=="function"?a(e):a}function of(e){var a=re();return Oi(a,J,e)}function Oi(e,a,t){var l=e.queue;if(l===null)throw Error(b(311));l.lastRenderedReducer=t;var u=e.baseQueue,o=l.pending;if(o!==null){if(u!==null){var f=u.next;u.next=o.next,o.next=f}a.baseQueue=u=o,l.pending=null}if(o=e.baseState,u===null)e.memoizedState=o;else{a=u.next;var d=f=null,i=null,n=a,p=!1;do{var m=n.lane&-536870913;if(m!==n.lane?(_&m)===m:(Ka&m)===m){var r=n.revertLane;if(r===0)i!==null&&(i=i.next={lane:0,revertLane:0,gesture:null,action:n.action,hasEagerState:n.hasEagerState,eagerState:n.eagerState,next:null}),m===Ul&&(p=!0);else if((Ka&r)===r){n=n.next,r===Ul&&(p=!0);continue}else m={lane:0,revertLane:n.revertLane,gesture:null,action:n.action,hasEagerState:n.hasEagerState,eagerState:n.eagerState,next:null},i===null?(d=i=m,f=o):i=i.next=m,H.lanes|=r,Dt|=r;m=n.action,Kt&&t(o,m),o=n.hasEagerState?n.eagerState:t(o,m)}else r={lane:m,revertLane:n.revertLane,gesture:n.gesture,action:n.action,hasEagerState:n.hasEagerState,eagerState:n.eagerState,next:null},i===null?(d=i=r,f=o):i=i.next=r,H.lanes|=m,Dt|=m;n=n.next}while(n!==null&&n!==a);if(i===null?f=o:i.next=d,!ta(o,e.memoizedState)&&(he=!0,p&&(t=Dl,t!==null)))throw t;e.memoizedState=o,e.baseState=f,e.baseQueue=i,l.lastRenderedState=o}return u===null&&(l.lanes=0),[e.memoizedState,l.dispatch]}function jd(e){var a=re(),t=a.queue;if(t===null)throw Error(b(311));t.lastRenderedReducer=e;var l=t.dispatch,u=t.pending,o=a.memoizedState;if(u!==null){t.pending=null;var f=u=u.next;do o=e(o,f.action),f=f.next;while(f!==u);ta(o,a.memoizedState)||(he=!0),a.memoizedState=o,a.baseQueue===null&&(a.baseState=o),t.lastRenderedState=o}return[o,l]}function vp(e,a,t){var l=H,u=re(),o=V;if(o){if(t===void 0)throw Error(b(407));t=t()}else t=a();var f=!ta((J||u).memoizedState,t);if(f&&(u.memoizedState=t,he=!0),u=u.queue,Ui(kp.bind(null,l,u,e),[e]),u.getSnapshot!==a||f||pe!==null&&pe.memoizedState.tag&1){if(l.flags|=2048,Hl(9,{destroy:void 0},Ap.bind(null,l,u,t,a),null),W===null)throw Error(b(349));o||(Ka&127)!==0||Ip(l,a,t)}return t}function Ip(e,a,t){e.flags|=16384,e={getSnapshot:a,value:t},a=H.updateQueue,a===null?(a=Jf(),H.updateQueue=a,a.stores=[e]):(t=a.stores,t===null?a.stores=[e]:t.push(e))}function Ap(e,a,t,l){a.value=t,a.getSnapshot=l,Mp(a)&&wp(e)}function kp(e,a,t){return t(function(){Mp(a)&&wp(e)})}function Mp(e){var a=e.getSnapshot;e=e.value;try{var t=a();return!ta(e,t)}catch{return!0}}function wp(e){var a=al(e,2);a!==null&&Pe(a,e,2)}function Hn(e){var a=Ue();if(typeof e=="function"){var t=e;if(e=t(),Kt){ct(!0);try{t()}finally{ct(!1)}}}return a.memoizedState=a.baseState=e,a.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ja,lastRenderedState:e},a}function Dp(e,a,t,l){return e.baseState=t,Oi(e,J,typeof l=="function"?l:Ja)}function Bg(e,a,t,l,u){if(ed(e))throw Error(b(485));if(e=a.action,e!==null){var o={payload:u,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(f){o.listeners.push(f)}};O.T!==null?t(!0):o.isTransition=!1,l(o),t=a.pending,t===null?(o.next=a.pending=o,Tp(a,o)):(o.next=t.next,a.pending=t.next=o)}}function Tp(e,a){var t=a.action,l=a.payload,u=e.state;if(a.isTransition){var o=O.T,f={};O.T=f;try{var d=t(u,l),i=O.S;i!==null&&i(f,d),Ds(e,a,d)}catch(n){Nn(e,a,n)}finally{o!==null&&f.types!==null&&(o.types=f.types),O.T=o}}else try{o=t(u,l),Ds(e,a,o)}catch(n){Nn(e,a,n)}}function Ds(e,a,t){t!==null&&typeof t=="object"&&typeof t.then=="function"?t.then(function(l){Ts(e,a,l)},function(l){return Nn(e,a,l)}):Ts(e,a,t)}function Ts(e,a,t){a.status="fulfilled",a.value=t,Bp(a),e.state=t,a=e.pending,a!==null&&(t=a.next,t===a?e.pending=null:(t=t.next,a.next=t,Tp(e,t)))}function Nn(e,a,t){var l=e.pending;if(e.pending=null,l!==null){l=l.next;do a.status="rejected",a.reason=t,Bp(a),a=a.next;while(a!==l)}e.action=null}function Bp(e){e=e.listeners;for(var a=0;a<e.length;a++)(0,e[a])()}function zp(e,a){return a}function Bs(e,a){if(V){var t=W.formState;if(t!==null){e:{var l=H;if(V){if(te){a:{for(var u=te,o=ca;u.nodeType!==8;){if(!o){u=null;break a}if(u=ma(u.nextSibling),u===null){u=null;break a}}o=u.data,u=o==="F!"||o==="F"?u:null}if(u){te=ma(u.nextSibling),l=u.data==="F!";break e}}Mt(l)}l=!1}l&&(a=t[0])}}return t=Ue(),t.memoizedState=t.baseState=a,l={pending:null,lanes:0,dispatch:null,lastRenderedReducer:zp,lastRenderedState:a},t.queue=l,t=Yp.bind(null,H,l),l.dispatch=t,l=Hn(!1),o=Gi.bind(null,H,!1,l.queue),l=Ue(),u={state:a,dispatch:null,action:e,pending:null},l.queue=u,t=Bg.bind(null,H,u,o,t),u.dispatch=t,l.memoizedState=e,[a,t,!1]}function zs(e){var a=re();return Rp(a,J,e)}function Rp(e,a,t){if(a=Oi(e,a,zp)[0],e=of(Ja)[0],typeof a=="object"&&a!==null&&typeof a.then=="function")try{var l=Wu(a)}catch(f){throw f===jl?Kf:f}else l=a;a=re();var u=a.queue,o=u.dispatch;return t!==a.memoizedState&&(H.flags|=2048,Hl(9,{destroy:void 0},zg.bind(null,u,t),null)),[l,o,e]}function zg(e,a){e.action=a}function Rs(e){var a=re(),t=J;if(t!==null)return Rp(a,t,e);re(),a=a.memoizedState,t=re();var l=t.queue.dispatch;return t.memoizedState=e,[a,l,!1]}function Hl(e,a,t,l){return e={tag:e,create:t,deps:l,inst:a,next:null},a=H.updateQueue,a===null&&(a=Jf(),H.updateQueue=a),t=a.lastEffect,t===null?a.lastEffect=e.next=e:(l=t.next,t.next=e,e.next=l,a.lastEffect=e),e}function qp(){return re().memoizedState}function ff(e,a,t,l){var u=Ue();H.flags|=e,u.memoizedState=Hl(1|a,{destroy:void 0},t,l===void 0?null:l)}function $f(e,a,t,l){var u=re();l=l===void 0?null:l;var o=u.memoizedState.inst;J!==null&&l!==null&&Di(l,J.memoizedState.deps)?u.memoizedState=Hl(a,o,t,l):(H.flags|=e,u.memoizedState=Hl(1|a,o,t,l))}function qs(e,a){ff(8390656,8,e,a)}function Ui(e,a){$f(2048,8,e,a)}function Rg(e){H.flags|=4;var a=H.updateQueue;if(a===null)a=Jf(),H.updateQueue=a,a.events=[e];else{var t=a.events;t===null?a.events=[e]:t.push(e)}}function Op(e){var a=re().memoizedState;return Rg({ref:a,nextImpl:e}),function(){if((X&2)!==0)throw Error(b(440));return a.impl.apply(void 0,arguments)}}function Up(e,a){return $f(4,2,e,a)}function Ep(e,a){return $f(4,4,e,a)}function Hp(e,a){if(typeof a=="function"){e=e();var t=a(e);return function(){typeof t=="function"?t():a(null)}}if(a!=null)return e=e(),a.current=e,function(){a.current=null}}function Np(e,a,t){t=t!=null?t.concat([e]):null,$f(4,4,Hp.bind(null,a,e),t)}function Ei(){}function Gp(e,a){var t=re();a=a===void 0?null:a;var l=t.memoizedState;return a!==null&&Di(a,l[1])?l[0]:(t.memoizedState=[e,a],e)}function Fp(e,a){var t=re();a=a===void 0?null:a;var l=t.memoizedState;if(a!==null&&Di(a,l[1]))return l[0];if(l=e(),Kt){ct(!0);try{e()}finally{ct(!1)}}return t.memoizedState=[l,a],l}function Hi(e,a,t){return t===void 0||(Ka&1073741824)!==0&&(_&261930)===0?e.memoizedState=a:(e.memoizedState=t,e=Dm(),H.lanes|=e,Dt|=e,t)}function _p(e,a,t,l){return ta(t,a)?t:El.current!==null?(e=Hi(e,t,l),ta(e,a)||(he=!0),e):(Ka&42)===0||(Ka&1073741824)!==0&&(_&261930)===0?(he=!0,e.memoizedState=t):(e=Dm(),H.lanes|=e,Dt|=e,a)}function Vp(e,a,t,l,u){var o=P.p;P.p=o!==0&&8>o?o:8;var f=O.T,d={};O.T=d,Gi(e,!1,a,t);try{var i=u(),n=O.S;if(n!==null&&n(d,i),i!==null&&typeof i=="object"&&typeof i.then=="function"){var p=wg(i,l);Au(e,a,p,aa(e))}else Au(e,a,l,aa(e))}catch(m){Au(e,a,{then:function(){},status:"rejected",reason:m},aa())}finally{P.p=o,f!==null&&d.types!==null&&(f.types=d.types),O.T=f}}function qg(){}function Gn(e,a,t,l){if(e.tag!==5)throw Error(b(476));var u=Xp(e).queue;Vp(e,u,a,_t,t===null?qg:function(){return Pp(e),t(l)})}function Xp(e){var a=e.memoizedState;if(a!==null)return a;a={memoizedState:_t,baseState:_t,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ja,lastRenderedState:_t},next:null};var t={};return a.next={memoizedState:t,baseState:t,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ja,lastRenderedState:t},next:null},e.memoizedState=a,e=e.alternate,e!==null&&(e.memoizedState=a),a}function Pp(e){var a=Xp(e);a.next===null&&(a=e.alternate.memoizedState),Au(e,a.next.queue,{},aa())}function Ni(){return we(_u)}function Qp(){return re().memoizedState}function jp(){return re().memoizedState}function Og(e){for(var a=e.return;a!==null;){switch(a.tag){case 24:case 3:var t=aa();e=yt(t);var l=St(a,e,t);l!==null&&(Pe(l,a,t),bu(l,a,t)),a={cache:Ii()},e.payload=a;return}a=a.return}}function Ug(e,a,t){var l=aa();t={lane:l,revertLane:0,gesture:null,action:t,hasEagerState:!1,eagerState:null,next:null},ed(e)?Zp(a,t):(t=Si(e,a,t,l),t!==null&&(Pe(t,e,l),Kp(t,a,l)))}function Yp(e,a,t){var l=aa();Au(e,a,t,l)}function Au(e,a,t,l){var u={lane:l,revertLane:0,gesture:null,action:t,hasEagerState:!1,eagerState:null,next:null};if(ed(e))Zp(a,u);else{var o=e.alternate;if(e.lanes===0&&(o===null||o.lanes===0)&&(o=a.lastRenderedReducer,o!==null))try{var f=a.lastRenderedState,d=o(f,t);if(u.hasEagerState=!0,u.eagerState=d,ta(d,f))return Zf(e,a,u,0),W===null&&Yf(),!1}catch{}if(t=Si(e,a,u,l),t!==null)return Pe(t,e,l),Kp(t,a,l),!0}return!1}function Gi(e,a,t,l){if(l={lane:2,revertLane:Zi(),gesture:null,action:l,hasEagerState:!1,eagerState:null,next:null},ed(e)){if(a)throw Error(b(479))}else a=Si(e,t,l,2),a!==null&&Pe(a,e,2)}function ed(e){var a=e.alternate;return e===H||a!==null&&a===H}function Zp(e,a){Bl=Mf=!0;var t=e.pending;t===null?a.next=a:(a.next=t.next,t.next=a),e.pending=a}function Kp(e,a,t){if((t&4194048)!==0){var l=a.lanes;l&=e.pendingLanes,t|=l,a.lanes=t,Oc(e,t)}}var Nu={readContext:we,use:Wf,useCallback:de,useContext:de,useEffect:de,useImperativeHandle:de,useLayoutEffect:de,useInsertionEffect:de,useMemo:de,useReducer:de,useRef:de,useState:de,useDebugValue:de,useDeferredValue:de,useTransition:de,useSyncExternalStore:de,useId:de,useHostTransitionStatus:de,useFormState:de,useActionState:de,useOptimistic:de,useMemoCache:de,useCacheRefresh:de};Nu.useEffectEvent=de;var Jp={readContext:we,use:Wf,useCallback:function(e,a){return Ue().memoizedState=[e,a===void 0?null:a],e},useContext:we,useEffect:qs,useImperativeHandle:function(e,a,t){t=t!=null?t.concat([e]):null,ff(4194308,4,Hp.bind(null,a,e),t)},useLayoutEffect:function(e,a){return ff(4194308,4,e,a)},useInsertionEffect:function(e,a){ff(4,2,e,a)},useMemo:function(e,a){var t=Ue();a=a===void 0?null:a;var l=e();if(Kt){ct(!0);try{e()}finally{ct(!1)}}return t.memoizedState=[l,a],l},useReducer:function(e,a,t){var l=Ue();if(t!==void 0){var u=t(a);if(Kt){ct(!0);try{t(a)}finally{ct(!1)}}}else u=a;return l.memoizedState=l.baseState=u,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:u},l.queue=e,e=e.dispatch=Ug.bind(null,H,e),[l.memoizedState,e]},useRef:function(e){var a=Ue();return e={current:e},a.memoizedState=e},useState:function(e){e=Hn(e);var a=e.queue,t=Yp.bind(null,H,a);return a.dispatch=t,[e.memoizedState,t]},useDebugValue:Ei,useDeferredValue:function(e,a){var t=Ue();return Hi(t,e,a)},useTransition:function(){var e=Hn(!1);return e=Vp.bind(null,H,e.queue,!0,!1),Ue().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,a,t){var l=H,u=Ue();if(V){if(t===void 0)throw Error(b(407));t=t()}else{if(t=a(),W===null)throw Error(b(349));(_&127)!==0||Ip(l,a,t)}u.memoizedState=t;var o={value:t,getSnapshot:a};return u.queue=o,qs(kp.bind(null,l,o,e),[e]),l.flags|=2048,Hl(9,{destroy:void 0},Ap.bind(null,l,o,t,a),null),t},useId:function(){var e=Ue(),a=W.identifierPrefix;if(V){var t=Da,l=wa;t=(l&~(1<<32-ea(l)-1)).toString(32)+t,a="_"+a+"R_"+t,t=wf++,0<t&&(a+="H"+t.toString(32)),a+="_"}else t=Dg++,a="_"+a+"r_"+t.toString(32)+"_";return e.memoizedState=a},useHostTransitionStatus:Ni,useFormState:Bs,useActionState:Bs,useOptimistic:function(e){var a=Ue();a.memoizedState=a.baseState=e;var t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return a.queue=t,a=Gi.bind(null,H,!0,t),t.dispatch=a,[e,a]},useMemoCache:qi,useCacheRefresh:function(){return Ue().memoizedState=Og.bind(null,H)},useEffectEvent:function(e){var a=Ue(),t={impl:e};return a.memoizedState=t,function(){if((X&2)!==0)throw Error(b(440));return t.impl.apply(void 0,arguments)}}},Fi={readContext:we,use:Wf,useCallback:Gp,useContext:we,useEffect:Ui,useImperativeHandle:Np,useInsertionEffect:Up,useLayoutEffect:Ep,useMemo:Fp,useReducer:of,useRef:qp,useState:function(){return of(Ja)},useDebugValue:Ei,useDeferredValue:function(e,a){var t=re();return _p(t,J.memoizedState,e,a)},useTransition:function(){var e=of(Ja)[0],a=re().memoizedState;return[typeof e=="boolean"?e:Wu(e),a]},useSyncExternalStore:vp,useId:Qp,useHostTransitionStatus:Ni,useFormState:zs,useActionState:zs,useOptimistic:function(e,a){var t=re();return Dp(t,J,e,a)},useMemoCache:qi,useCacheRefresh:jp};Fi.useEffectEvent=Op;var Wp={readContext:we,use:Wf,useCallback:Gp,useContext:we,useEffect:Ui,useImperativeHandle:Np,useInsertionEffect:Up,useLayoutEffect:Ep,useMemo:Fp,useReducer:jd,useRef:qp,useState:function(){return jd(Ja)},useDebugValue:Ei,useDeferredValue:function(e,a){var t=re();return J===null?Hi(t,e,a):_p(t,J.memoizedState,e,a)},useTransition:function(){var e=jd(Ja)[0],a=re().memoizedState;return[typeof e=="boolean"?e:Wu(e),a]},useSyncExternalStore:vp,useId:Qp,useHostTransitionStatus:Ni,useFormState:Rs,useActionState:Rs,useOptimistic:function(e,a){var t=re();return J!==null?Dp(t,J,e,a):(t.baseState=e,[e,t.queue.dispatch])},useMemoCache:qi,useCacheRefresh:jp};Wp.useEffectEvent=Op;function Yd(e,a,t,l){a=e.memoizedState,t=t(l,a),t=t==null?a:le({},a,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}var Fn={enqueueSetState:function(e,a,t){e=e._reactInternals;var l=aa(),u=yt(l);u.payload=a,t!=null&&(u.callback=t),a=St(e,u,l),a!==null&&(Pe(a,e,l),bu(a,e,l))},enqueueReplaceState:function(e,a,t){e=e._reactInternals;var l=aa(),u=yt(l);u.tag=1,u.payload=a,t!=null&&(u.callback=t),a=St(e,u,l),a!==null&&(Pe(a,e,l),bu(a,e,l))},enqueueForceUpdate:function(e,a){e=e._reactInternals;var t=aa(),l=yt(t);l.tag=2,a!=null&&(l.callback=a),a=St(e,l,t),a!==null&&(Pe(a,e,t),bu(a,e,t))}};function Os(e,a,t,l,u,o,f){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(l,o,f):a.prototype&&a.prototype.isPureReactComponent?!qu(t,l)||!qu(u,o):!0}function Us(e,a,t,l){e=a.state,typeof a.componentWillReceiveProps=="function"&&a.componentWillReceiveProps(t,l),typeof a.UNSAFE_componentWillReceiveProps=="function"&&a.UNSAFE_componentWillReceiveProps(t,l),a.state!==e&&Fn.enqueueReplaceState(a,a.state,null)}function Jt(e,a){var t=a;if("ref"in a){t={};for(var l in a)l!=="ref"&&(t[l]=a[l])}if(e=e.defaultProps){t===a&&(t=le({},t));for(var u in e)t[u]===void 0&&(t[u]=e[u])}return t}function $p(e){Sf(e)}function em(e){console.error(e)}function am(e){Sf(e)}function Df(e,a){try{var t=e.onUncaughtError;t(a.value,{componentStack:a.stack})}catch(l){setTimeout(function(){throw l})}}function Es(e,a,t){try{var l=e.onCaughtError;l(t.value,{componentStack:t.stack,errorBoundary:a.tag===1?a.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function _n(e,a,t){return t=yt(t),t.tag=3,t.payload={element:null},t.callback=function(){Df(e,a)},t}function tm(e){return e=yt(e),e.tag=3,e}function lm(e,a,t,l){var u=t.type.getDerivedStateFromError;if(typeof u=="function"){var o=l.value;e.payload=function(){return u(o)},e.callback=function(){Es(a,t,l)}}var f=t.stateNode;f!==null&&typeof f.componentDidCatch=="function"&&(e.callback=function(){Es(a,t,l),typeof u!="function"&&(Ct===null?Ct=new Set([this]):Ct.add(this));var d=l.stack;this.componentDidCatch(l.value,{componentStack:d!==null?d:""})})}function Eg(e,a,t,l,u){if(t.flags|=32768,l!==null&&typeof l=="object"&&typeof l.then=="function"){if(a=t.alternate,a!==null&&Ql(a,t,u,!0),t=la.current,t!==null){switch(t.tag){case 31:case 13:return pa===null?qf():t.alternate===null&&ne===0&&(ne=3),t.flags&=-257,t.flags|=65536,t.lanes=u,l===If?t.flags|=16384:(a=t.updateQueue,a===null?t.updateQueue=new Set([l]):a.add(l),on(e,l,u)),!1;case 22:return t.flags|=65536,l===If?t.flags|=16384:(a=t.updateQueue,a===null?(a={transitions:null,markerInstances:null,retryQueue:new Set([l])},t.updateQueue=a):(t=a.retryQueue,t===null?a.retryQueue=new Set([l]):t.add(l)),on(e,l,u)),!1}throw Error(b(435,t.tag))}return on(e,l,u),qf(),!1}if(V)return a=la.current,a!==null?((a.flags&65536)===0&&(a.flags|=256),a.flags|=65536,a.lanes=u,l!==Dn&&(e=Error(b(422),{cause:l}),Uu(sa(e,t)))):(l!==Dn&&(a=Error(b(423),{cause:l}),Uu(sa(a,t))),e=e.current.alternate,e.flags|=65536,u&=-u,e.lanes|=u,l=sa(l,t),u=_n(e.stateNode,l,u),Qd(e,u),ne!==4&&(ne=2)),!1;var o=Error(b(520),{cause:l});if(o=sa(o,t),wu===null?wu=[o]:wu.push(o),ne!==4&&(ne=2),a===null)return!0;l=sa(l,t),t=a;do{switch(t.tag){case 3:return t.flags|=65536,e=u&-u,t.lanes|=e,e=_n(t.stateNode,l,e),Qd(t,e),!1;case 1:if(a=t.type,o=t.stateNode,(t.flags&128)===0&&(typeof a.getDerivedStateFromError=="function"||o!==null&&typeof o.componentDidCatch=="function"&&(Ct===null||!Ct.has(o))))return t.flags|=65536,u&=-u,t.lanes|=u,u=tm(u),lm(u,e,t,l),Qd(t,u),!1}t=t.return}while(t!==null);return!1}var _i=Error(b(461)),he=!1;function Ae(e,a,t,l){a.child=e===null?gp(a,null,t,l):Zt(a,e.child,t,l)}function Hs(e,a,t,l,u){t=t.render;var o=a.ref;if("ref"in l){var f={};for(var d in l)d!=="ref"&&(f[d]=l[d])}else f=l;return Yt(a),l=Ti(e,a,t,f,o,u),d=Bi(),e!==null&&!he?(zi(e,a,u),Wa(e,a,u)):(V&&d&&bi(a),a.flags|=1,Ae(e,a,l,u),a.child)}function Ns(e,a,t,l,u){if(e===null){var o=t.type;return typeof o=="function"&&!Ci(o)&&o.defaultProps===void 0&&t.compare===null?(a.tag=15,a.type=o,um(e,a,o,l,u)):(e=lf(t.type,null,l,a,a.mode,u),e.ref=a.ref,e.return=a,a.child=e)}if(o=e.child,!Vi(e,u)){var f=o.memoizedProps;if(t=t.compare,t=t!==null?t:qu,t(f,l)&&e.ref===a.ref)return Wa(e,a,u)}return a.flags|=1,e=Qa(o,l),e.ref=a.ref,e.return=a,a.child=e}function um(e,a,t,l,u){if(e!==null){var o=e.memoizedProps;if(qu(o,l)&&e.ref===a.ref)if(he=!1,a.pendingProps=l=o,Vi(e,u))(e.flags&131072)!==0&&(he=!0);else return a.lanes=e.lanes,Wa(e,a,u)}return Vn(e,a,t,l,u)}function om(e,a,t,l){var u=l.children,o=e!==null?e.memoizedState:null;if(e===null&&a.stateNode===null&&(a.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),l.mode==="hidden"){if((a.flags&128)!==0){if(o=o!==null?o.baseLanes|t:t,e!==null){for(l=a.child=e.child,u=0;l!==null;)u=u|l.lanes|l.childLanes,l=l.sibling;l=u&~o}else l=0,a.child=null;return Gs(e,a,o,t,l)}if((t&536870912)!==0)a.memoizedState={baseLanes:0,cachePool:null},e!==null&&uf(a,o!==null?o.cachePool:null),o!==null?ws(a,o):Un(),Sp(a);else return l=a.lanes=536870912,Gs(e,a,o!==null?o.baseLanes|t:t,t,l)}else o!==null?(uf(a,o.cachePool),ws(a,o),rt(a),a.memoizedState=null):(e!==null&&uf(a,null),Un(),rt(a));return Ae(e,a,u,t),a.child}function hu(e,a){return e!==null&&e.tag===22||a.stateNode!==null||(a.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),a.sibling}function Gs(e,a,t,l,u){var o=Ai();return o=o===null?null:{parent:xe._currentValue,pool:o},a.memoizedState={baseLanes:t,cachePool:o},e!==null&&uf(a,null),Un(),Sp(a),e!==null&&Ql(e,a,l,!0),a.childLanes=u,null}function df(e,a){return a=Tf({mode:a.mode,children:a.children},e.mode),a.ref=e.ref,e.child=a,a.return=e,a}function Fs(e,a,t){return Zt(a,e.child,null,t),e=df(a,a.pendingProps),e.flags|=2,Ze(a),a.memoizedState=null,e}function Hg(e,a,t){var l=a.pendingProps,u=(a.flags&128)!==0;if(a.flags&=-129,e===null){if(V){if(l.mode==="hidden")return e=df(a,l),a.lanes=536870912,hu(null,e);if(En(a),(e=te)?(e=Jm(e,ca),e=e!==null&&e.data==="&"?e:null,e!==null&&(a.memoizedState={dehydrated:e,treeContext:kt!==null?{id:wa,overflow:Da}:null,retryLane:536870912,hydrationErrors:null},t=rp(e),t.return=a,a.child=t,Me=a,te=null)):e=null,e===null)throw Mt(a);return a.lanes=536870912,null}return df(a,l)}var o=e.memoizedState;if(o!==null){var f=o.dehydrated;if(En(a),u)if(a.flags&256)a.flags&=-257,a=Fs(e,a,t);else if(a.memoizedState!==null)a.child=e.child,a.flags|=128,a=null;else throw Error(b(558));else if(he||Ql(e,a,t,!1),u=(t&e.childLanes)!==0,he||u){if(l=W,l!==null&&(f=Uc(l,t),f!==0&&f!==o.retryLane))throw o.retryLane=f,al(e,f),Pe(l,e,f),_i;qf(),a=Fs(e,a,t)}else e=o.treeContext,te=ma(f.nextSibling),Me=a,V=!0,Lt=null,ca=!1,e!==null&&cp(a,e),a=df(a,l),a.flags|=4096;return a}return e=Qa(e.child,{mode:l.mode,children:l.children}),e.ref=a.ref,a.child=e,e.return=a,e}function nf(e,a){var t=a.ref;if(t===null)e!==null&&e.ref!==null&&(a.flags|=4194816);else{if(typeof t!="function"&&typeof t!="object")throw Error(b(284));(e===null||e.ref!==t)&&(a.flags|=4194816)}}function Vn(e,a,t,l,u){return Yt(a),t=Ti(e,a,t,l,void 0,u),l=Bi(),e!==null&&!he?(zi(e,a,u),Wa(e,a,u)):(V&&l&&bi(a),a.flags|=1,Ae(e,a,t,u),a.child)}function _s(e,a,t,l,u,o){return Yt(a),a.updateQueue=null,t=bp(a,l,t,u),Cp(e),l=Bi(),e!==null&&!he?(zi(e,a,o),Wa(e,a,o)):(V&&l&&bi(a),a.flags|=1,Ae(e,a,t,o),a.child)}function Vs(e,a,t,l,u){if(Yt(a),a.stateNode===null){var o=bl,f=t.contextType;typeof f=="object"&&f!==null&&(o=we(f)),o=new t(l,o),a.memoizedState=o.state!==null&&o.state!==void 0?o.state:null,o.updater=Fn,a.stateNode=o,o._reactInternals=a,o=a.stateNode,o.props=l,o.state=a.memoizedState,o.refs={},Mi(a),f=t.contextType,o.context=typeof f=="object"&&f!==null?we(f):bl,o.state=a.memoizedState,f=t.getDerivedStateFromProps,typeof f=="function"&&(Yd(a,t,f,l),o.state=a.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof o.getSnapshotBeforeUpdate=="function"||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(f=o.state,typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount(),f!==o.state&&Fn.enqueueReplaceState(o,o.state,null),Iu(a,l,o,u),vu(),o.state=a.memoizedState),typeof o.componentDidMount=="function"&&(a.flags|=4194308),l=!0}else if(e===null){o=a.stateNode;var d=a.memoizedProps,i=Jt(t,d);o.props=i;var n=o.context,p=t.contextType;f=bl,typeof p=="object"&&p!==null&&(f=we(p));var m=t.getDerivedStateFromProps;p=typeof m=="function"||typeof o.getSnapshotBeforeUpdate=="function",d=a.pendingProps!==d,p||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(d||n!==f)&&Us(a,o,l,f),dt=!1;var r=a.memoizedState;o.state=r,Iu(a,l,o,u),vu(),n=a.memoizedState,d||r!==n||dt?(typeof m=="function"&&(Yd(a,t,m,l),n=a.memoizedState),(i=dt||Os(a,t,i,l,r,n,f))?(p||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount=="function"&&(a.flags|=4194308)):(typeof o.componentDidMount=="function"&&(a.flags|=4194308),a.memoizedProps=l,a.memoizedState=n),o.props=l,o.state=n,o.context=f,l=i):(typeof o.componentDidMount=="function"&&(a.flags|=4194308),l=!1)}else{o=a.stateNode,qn(e,a),f=a.memoizedProps,p=Jt(t,f),o.props=p,m=a.pendingProps,r=o.context,n=t.contextType,i=bl,typeof n=="object"&&n!==null&&(i=we(n)),d=t.getDerivedStateFromProps,(n=typeof d=="function"||typeof o.getSnapshotBeforeUpdate=="function")||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(f!==m||r!==i)&&Us(a,o,l,i),dt=!1,r=a.memoizedState,o.state=r,Iu(a,l,o,u),vu();var s=a.memoizedState;f!==m||r!==s||dt||e!==null&&e.dependencies!==null&&vf(e.dependencies)?(typeof d=="function"&&(Yd(a,t,d,l),s=a.memoizedState),(p=dt||Os(a,t,p,l,r,s,i)||e!==null&&e.dependencies!==null&&vf(e.dependencies))?(n||typeof o.UNSAFE_componentWillUpdate!="function"&&typeof o.componentWillUpdate!="function"||(typeof o.componentWillUpdate=="function"&&o.componentWillUpdate(l,s,i),typeof o.UNSAFE_componentWillUpdate=="function"&&o.UNSAFE_componentWillUpdate(l,s,i)),typeof o.componentDidUpdate=="function"&&(a.flags|=4),typeof o.getSnapshotBeforeUpdate=="function"&&(a.flags|=1024)):(typeof o.componentDidUpdate!="function"||f===e.memoizedProps&&r===e.memoizedState||(a.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||f===e.memoizedProps&&r===e.memoizedState||(a.flags|=1024),a.memoizedProps=l,a.memoizedState=s),o.props=l,o.state=s,o.context=i,l=p):(typeof o.componentDidUpdate!="function"||f===e.memoizedProps&&r===e.memoizedState||(a.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||f===e.memoizedProps&&r===e.memoizedState||(a.flags|=1024),l=!1)}return o=l,nf(e,a),l=(a.flags&128)!==0,o||l?(o=a.stateNode,t=l&&typeof t.getDerivedStateFromError!="function"?null:o.render(),a.flags|=1,e!==null&&l?(a.child=Zt(a,e.child,null,u),a.child=Zt(a,null,t,u)):Ae(e,a,t,u),a.memoizedState=o.state,e=a.child):e=Wa(e,a,u),e}function Xs(e,a,t,l){return jt(),a.flags|=256,Ae(e,a,t,l),a.child}var Zd={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Kd(e){return{baseLanes:e,cachePool:mp()}}function Jd(e,a,t){return e=e!==null?e.childLanes&~t:0,a&&(e|=Je),e}function fm(e,a,t){var l=a.pendingProps,u=!1,o=(a.flags&128)!==0,f;if((f=o)||(f=e!==null&&e.memoizedState===null?!1:(ie.current&2)!==0),f&&(u=!0,a.flags&=-129),f=(a.flags&32)!==0,a.flags&=-33,e===null){if(V){if(u?it(a):rt(a),(e=te)?(e=Jm(e,ca),e=e!==null&&e.data!=="&"?e:null,e!==null&&(a.memoizedState={dehydrated:e,treeContext:kt!==null?{id:wa,overflow:Da}:null,retryLane:536870912,hydrationErrors:null},t=rp(e),t.return=a,a.child=t,Me=a,te=null)):e=null,e===null)throw Mt(a);return li(e)?a.lanes=32:a.lanes=536870912,null}var d=l.children;return l=l.fallback,u?(rt(a),u=a.mode,d=Tf({mode:"hidden",children:d},u),l=Vt(l,u,t,null),d.return=a,l.return=a,d.sibling=l,a.child=d,l=a.child,l.memoizedState=Kd(t),l.childLanes=Jd(e,f,t),a.memoizedState=Zd,hu(null,l)):(it(a),Xn(a,d))}var i=e.memoizedState;if(i!==null&&(d=i.dehydrated,d!==null)){if(o)a.flags&256?(it(a),a.flags&=-257,a=Wd(e,a,t)):a.memoizedState!==null?(rt(a),a.child=e.child,a.flags|=128,a=null):(rt(a),d=l.fallback,u=a.mode,l=Tf({mode:"visible",children:l.children},u),d=Vt(d,u,t,null),d.flags|=2,l.return=a,d.return=a,l.sibling=d,a.child=l,Zt(a,e.child,null,t),l=a.child,l.memoizedState=Kd(t),l.childLanes=Jd(e,f,t),a.memoizedState=Zd,a=hu(null,l));else if(it(a),li(d)){if(f=d.nextSibling&&d.nextSibling.dataset,f)var n=f.dgst;f=n,l=Error(b(419)),l.stack="",l.digest=f,Uu({value:l,source:null,stack:null}),a=Wd(e,a,t)}else if(he||Ql(e,a,t,!1),f=(t&e.childLanes)!==0,he||f){if(f=W,f!==null&&(l=Uc(f,t),l!==0&&l!==i.retryLane))throw i.retryLane=l,al(e,l),Pe(f,e,l),_i;ti(d)||qf(),a=Wd(e,a,t)}else ti(d)?(a.flags|=192,a.child=e.child,a=null):(e=i.treeContext,te=ma(d.nextSibling),Me=a,V=!0,Lt=null,ca=!1,e!==null&&cp(a,e),a=Xn(a,l.children),a.flags|=4096);return a}return u?(rt(a),d=l.fallback,u=a.mode,i=e.child,n=i.sibling,l=Qa(i,{mode:"hidden",children:l.children}),l.subtreeFlags=i.subtreeFlags&65011712,n!==null?d=Qa(n,d):(d=Vt(d,u,t,null),d.flags|=2),d.return=a,l.return=a,l.sibling=d,a.child=l,hu(null,l),l=a.child,d=e.child.memoizedState,d===null?d=Kd(t):(u=d.cachePool,u!==null?(i=xe._currentValue,u=u.parent!==i?{parent:i,pool:i}:u):u=mp(),d={baseLanes:d.baseLanes|t,cachePool:u}),l.memoizedState=d,l.childLanes=Jd(e,f,t),a.memoizedState=Zd,hu(e.child,l)):(it(a),t=e.child,e=t.sibling,t=Qa(t,{mode:"visible",children:l.children}),t.return=a,t.sibling=null,e!==null&&(f=a.deletions,f===null?(a.deletions=[e],a.flags|=16):f.push(e)),a.child=t,a.memoizedState=null,t)}function Xn(e,a){return a=Tf({mode:"visible",children:a},e.mode),a.return=e,e.child=a}function Tf(e,a){return e=Ke(22,e,null,a),e.lanes=0,e}function Wd(e,a,t){return Zt(a,e.child,null,t),e=Xn(a,a.pendingProps.children),e.flags|=2,a.memoizedState=null,e}function Ps(e,a,t){e.lanes|=a;var l=e.alternate;l!==null&&(l.lanes|=a),Bn(e.return,a,t)}function $d(e,a,t,l,u,o){var f=e.memoizedState;f===null?e.memoizedState={isBackwards:a,rendering:null,renderingStartTime:0,last:l,tail:t,tailMode:u,treeForkCount:o}:(f.isBackwards=a,f.rendering=null,f.renderingStartTime=0,f.last=l,f.tail=t,f.tailMode=u,f.treeForkCount=o)}function dm(e,a,t){var l=a.pendingProps,u=l.revealOrder,o=l.tail;l=l.children;var f=ie.current,d=(f&2)!==0;if(d?(f=f&1|2,a.flags|=128):f&=1,$(ie,f),Ae(e,a,l,t),l=V?Ou:0,!d&&e!==null&&(e.flags&128)!==0)e:for(e=a.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Ps(e,t,a);else if(e.tag===19)Ps(e,t,a);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===a)break e;for(;e.sibling===null;){if(e.return===null||e.return===a)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(u){case"forwards":for(t=a.child,u=null;t!==null;)e=t.alternate,e!==null&&kf(e)===null&&(u=t),t=t.sibling;t=u,t===null?(u=a.child,a.child=null):(u=t.sibling,t.sibling=null),$d(a,!1,u,t,o,l);break;case"backwards":case"unstable_legacy-backwards":for(t=null,u=a.child,a.child=null;u!==null;){if(e=u.alternate,e!==null&&kf(e)===null){a.child=u;break}e=u.sibling,u.sibling=t,t=u,u=e}$d(a,!0,t,null,o,l);break;case"together":$d(a,!1,null,null,void 0,l);break;default:a.memoizedState=null}return a.child}function Wa(e,a,t){if(e!==null&&(a.dependencies=e.dependencies),Dt|=a.lanes,(t&a.childLanes)===0)if(e!==null){if(Ql(e,a,t,!1),(t&a.childLanes)===0)return null}else return null;if(e!==null&&a.child!==e.child)throw Error(b(153));if(a.child!==null){for(e=a.child,t=Qa(e,e.pendingProps),a.child=t,t.return=a;e.sibling!==null;)e=e.sibling,t=t.sibling=Qa(e,e.pendingProps),t.return=a;t.sibling=null}return a.child}function Vi(e,a){return(e.lanes&a)!==0?!0:(e=e.dependencies,!!(e!==null&&vf(e)))}function Ng(e,a,t){switch(a.tag){case 3:hf(a,a.stateNode.containerInfo),nt(a,xe,e.memoizedState.cache),jt();break;case 27:case 5:Ln(a);break;case 4:hf(a,a.stateNode.containerInfo);break;case 10:nt(a,a.type,a.memoizedProps.value);break;case 31:if(a.memoizedState!==null)return a.flags|=128,En(a),null;break;case 13:var l=a.memoizedState;if(l!==null)return l.dehydrated!==null?(it(a),a.flags|=128,null):(t&a.child.childLanes)!==0?fm(e,a,t):(it(a),e=Wa(e,a,t),e!==null?e.sibling:null);it(a);break;case 19:var u=(e.flags&128)!==0;if(l=(t&a.childLanes)!==0,l||(Ql(e,a,t,!1),l=(t&a.childLanes)!==0),u){if(l)return dm(e,a,t);a.flags|=128}if(u=a.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),$(ie,ie.current),l)break;return null;case 22:return a.lanes=0,om(e,a,t,a.pendingProps);case 24:nt(a,xe,e.memoizedState.cache)}return Wa(e,a,t)}function nm(e,a,t){if(e!==null)if(e.memoizedProps!==a.pendingProps)he=!0;else{if(!Vi(e,t)&&(a.flags&128)===0)return he=!1,Ng(e,a,t);he=(e.flags&131072)!==0}else he=!1,V&&(a.flags&1048576)!==0&&sp(a,Ou,a.index);switch(a.lanes=0,a.tag){case 16:e:{var l=a.pendingProps;if(e=Gt(a.elementType),a.type=e,typeof e=="function")Ci(e)?(l=Jt(e,l),a.tag=1,a=Vs(null,a,e,l,t)):(a.tag=0,a=Vn(null,a,e,l,t));else{if(e!=null){var u=e.$$typeof;if(u===di){a.tag=11,a=Hs(null,a,e,l,t);break e}else if(u===ni){a.tag=14,a=Ns(null,a,e,l,t);break e}}throw a=hn(e)||e,Error(b(306,a,""))}}return a;case 0:return Vn(e,a,a.type,a.pendingProps,t);case 1:return l=a.type,u=Jt(l,a.pendingProps),Vs(e,a,l,u,t);case 3:e:{if(hf(a,a.stateNode.containerInfo),e===null)throw Error(b(387));l=a.pendingProps;var o=a.memoizedState;u=o.element,qn(e,a),Iu(a,l,null,t);var f=a.memoizedState;if(l=f.cache,nt(a,xe,l),l!==o.cache&&zn(a,[xe],t,!0),vu(),l=f.element,o.isDehydrated)if(o={element:l,isDehydrated:!1,cache:f.cache},a.updateQueue.baseState=o,a.memoizedState=o,a.flags&256){a=Xs(e,a,l,t);break e}else if(l!==u){u=sa(Error(b(424)),a),Uu(u),a=Xs(e,a,l,t);break e}else for(e=a.stateNode.containerInfo,e.nodeType===9?e=e.body:e=e.nodeName==="HTML"?e.ownerDocument.body:e,te=ma(e.firstChild),Me=a,V=!0,Lt=null,ca=!0,t=gp(a,null,l,t),a.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(jt(),l===u){a=Wa(e,a,t);break e}Ae(e,a,l,t)}a=a.child}return a;case 26:return nf(e,a),e===null?(t=pc(a.type,null,a.pendingProps,null))?a.memoizedState=t:V||(t=a.type,e=a.pendingProps,l=Hf(gt.current).createElement(t),l[ke]=a,l[Qe]=e,De(l,t,e),ve(l),a.stateNode=l):a.memoizedState=pc(a.type,e.memoizedProps,a.pendingProps,e.memoizedState),null;case 27:return Ln(a),e===null&&V&&(l=a.stateNode=Wm(a.type,a.pendingProps,gt.current),Me=a,ca=!0,u=te,Bt(a.type)?(ui=u,te=ma(l.firstChild)):te=u),Ae(e,a,a.pendingProps.children,t),nf(e,a),e===null&&(a.flags|=4194304),a.child;case 5:return e===null&&V&&((u=l=te)&&(l=p1(l,a.type,a.pendingProps,ca),l!==null?(a.stateNode=l,Me=a,te=ma(l.firstChild),ca=!1,u=!0):u=!1),u||Mt(a)),Ln(a),u=a.type,o=a.pendingProps,f=e!==null?e.memoizedProps:null,l=o.children,ei(u,o)?l=null:f!==null&&ei(u,f)&&(a.flags|=32),a.memoizedState!==null&&(u=Ti(e,a,Tg,null,null,t),_u._currentValue=u),nf(e,a),Ae(e,a,l,t),a.child;case 6:return e===null&&V&&((e=t=te)&&(t=m1(t,a.pendingProps,ca),t!==null?(a.stateNode=t,Me=a,te=null,e=!0):e=!1),e||Mt(a)),null;case 13:return fm(e,a,t);case 4:return hf(a,a.stateNode.containerInfo),l=a.pendingProps,e===null?a.child=Zt(a,null,l,t):Ae(e,a,l,t),a.child;case 11:return Hs(e,a,a.type,a.pendingProps,t);case 7:return Ae(e,a,a.pendingProps,t),a.child;case 8:return Ae(e,a,a.pendingProps.children,t),a.child;case 12:return Ae(e,a,a.pendingProps.children,t),a.child;case 10:return l=a.pendingProps,nt(a,a.type,l.value),Ae(e,a,l.children,t),a.child;case 9:return u=a.type._context,l=a.pendingProps.children,Yt(a),u=we(u),l=l(u),a.flags|=1,Ae(e,a,l,t),a.child;case 14:return Ns(e,a,a.type,a.pendingProps,t);case 15:return um(e,a,a.type,a.pendingProps,t);case 19:return dm(e,a,t);case 31:return Hg(e,a,t);case 22:return om(e,a,t,a.pendingProps);case 24:return Yt(a),l=we(xe),e===null?(u=Ai(),u===null&&(u=W,o=Ii(),u.pooledCache=o,o.refCount++,o!==null&&(u.pooledCacheLanes|=t),u=o),a.memoizedState={parent:l,cache:u},Mi(a),nt(a,xe,u)):((e.lanes&t)!==0&&(qn(e,a),Iu(a,null,null,t),vu()),u=e.memoizedState,o=a.memoizedState,u.parent!==l?(u={parent:l,cache:l},a.memoizedState=u,a.lanes===0&&(a.memoizedState=a.updateQueue.baseState=u),nt(a,xe,l)):(l=o.cache,nt(a,xe,l),l!==u.cache&&zn(a,[xe],t,!0))),Ae(e,a,a.pendingProps.children,t),a.child;case 29:throw a.pendingProps}throw Error(b(156,a.tag))}function Ea(e){e.flags|=4}function en(e,a,t,l,u){if((a=(e.mode&32)!==0)&&(a=!1),a){if(e.flags|=16777216,(u&335544128)===u)if(e.stateNode.complete)e.flags|=8192;else if(zm())e.flags|=8192;else throw Pt=If,ki}else e.flags&=-16777217}function Qs(e,a){if(a.type!=="stylesheet"||(a.state.loading&4)!==0)e.flags&=-16777217;else if(e.flags|=16777216,!ax(a))if(zm())e.flags|=8192;else throw Pt=If,ki}function Qo(e,a){a!==null&&(e.flags|=4),e.flags&16384&&(a=e.tag!==22?Rc():536870912,e.lanes|=a,Nl|=a)}function iu(e,a){if(!V)switch(e.tailMode){case"hidden":a=e.tail;for(var t=null;a!==null;)a.alternate!==null&&(t=a),a=a.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var l=null;t!==null;)t.alternate!==null&&(l=t),t=t.sibling;l===null?a||e.tail===null?e.tail=null:e.tail.sibling=null:l.sibling=null}}function ae(e){var a=e.alternate!==null&&e.alternate.child===e.child,t=0,l=0;if(a)for(var u=e.child;u!==null;)t|=u.lanes|u.childLanes,l|=u.subtreeFlags&65011712,l|=u.flags&65011712,u.return=e,u=u.sibling;else for(u=e.child;u!==null;)t|=u.lanes|u.childLanes,l|=u.subtreeFlags,l|=u.flags,u.return=e,u=u.sibling;return e.subtreeFlags|=l,e.childLanes=t,a}function Gg(e,a,t){var l=a.pendingProps;switch(vi(a),a.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return ae(a),null;case 1:return ae(a),null;case 3:return t=a.stateNode,l=null,e!==null&&(l=e.memoizedState.cache),a.memoizedState.cache!==l&&(a.flags|=2048),ja(xe),Rl(),t.pendingContext&&(t.context=t.pendingContext,t.pendingContext=null),(e===null||e.child===null)&&(rl(a)?Ea(a):e===null||e.memoizedState.isDehydrated&&(a.flags&256)===0||(a.flags|=1024,Pd())),ae(a),null;case 26:var u=a.type,o=a.memoizedState;return e===null?(Ea(a),o!==null?(ae(a),Qs(a,o)):(ae(a),en(a,u,null,l,t))):o?o!==e.memoizedState?(Ea(a),ae(a),Qs(a,o)):(ae(a),a.flags&=-16777217):(e=e.memoizedProps,e!==l&&Ea(a),ae(a),en(a,u,e,l,t)),null;case 27:if(gf(a),t=gt.current,u=a.type,e!==null&&a.stateNode!=null)e.memoizedProps!==l&&Ea(a);else{if(!l){if(a.stateNode===null)throw Error(b(166));return ae(a),null}e=Ba.current,rl(a)?Cs(a,e):(e=Wm(u,l,t),a.stateNode=e,Ea(a))}return ae(a),null;case 5:if(gf(a),u=a.type,e!==null&&a.stateNode!=null)e.memoizedProps!==l&&Ea(a);else{if(!l){if(a.stateNode===null)throw Error(b(166));return ae(a),null}if(o=Ba.current,rl(a))Cs(a,o);else{var f=Hf(gt.current);switch(o){case 1:o=f.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:o=f.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":o=f.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":o=f.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":o=f.createElement("div"),o.innerHTML="<script><\/script>",o=o.removeChild(o.firstChild);break;case"select":o=typeof l.is=="string"?f.createElement("select",{is:l.is}):f.createElement("select"),l.multiple?o.multiple=!0:l.size&&(o.size=l.size);break;default:o=typeof l.is=="string"?f.createElement(u,{is:l.is}):f.createElement(u)}}o[ke]=a,o[Qe]=l;e:for(f=a.child;f!==null;){if(f.tag===5||f.tag===6)o.appendChild(f.stateNode);else if(f.tag!==4&&f.tag!==27&&f.child!==null){f.child.return=f,f=f.child;continue}if(f===a)break e;for(;f.sibling===null;){if(f.return===null||f.return===a)break e;f=f.return}f.sibling.return=f.return,f=f.sibling}a.stateNode=o;e:switch(De(o,u,l),u){case"button":case"input":case"select":case"textarea":l=!!l.autoFocus;break e;case"img":l=!0;break e;default:l=!1}l&&Ea(a)}}return ae(a),en(a,a.type,e===null?null:e.memoizedProps,a.pendingProps,t),null;case 6:if(e&&a.stateNode!=null)e.memoizedProps!==l&&Ea(a);else{if(typeof l!="string"&&a.stateNode===null)throw Error(b(166));if(e=gt.current,rl(a)){if(e=a.stateNode,t=a.memoizedProps,l=null,u=Me,u!==null)switch(u.tag){case 27:case 5:l=u.memoizedProps}e[ke]=a,e=!!(e.nodeValue===t||l!==null&&l.suppressHydrationWarning===!0||Ym(e.nodeValue,t)),e||Mt(a,!0)}else e=Hf(e).createTextNode(l),e[ke]=a,a.stateNode=e}return ae(a),null;case 31:if(t=a.memoizedState,e===null||e.memoizedState!==null){if(l=rl(a),t!==null){if(e===null){if(!l)throw Error(b(318));if(e=a.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(b(557));e[ke]=a}else jt(),(a.flags&128)===0&&(a.memoizedState=null),a.flags|=4;ae(a),e=!1}else t=Pd(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=t),e=!0;if(!e)return a.flags&256?(Ze(a),a):(Ze(a),null);if((a.flags&128)!==0)throw Error(b(558))}return ae(a),null;case 13:if(l=a.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(u=rl(a),l!==null&&l.dehydrated!==null){if(e===null){if(!u)throw Error(b(318));if(u=a.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(b(317));u[ke]=a}else jt(),(a.flags&128)===0&&(a.memoizedState=null),a.flags|=4;ae(a),u=!1}else u=Pd(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=u),u=!0;if(!u)return a.flags&256?(Ze(a),a):(Ze(a),null)}return Ze(a),(a.flags&128)!==0?(a.lanes=t,a):(t=l!==null,e=e!==null&&e.memoizedState!==null,t&&(l=a.child,u=null,l.alternate!==null&&l.alternate.memoizedState!==null&&l.alternate.memoizedState.cachePool!==null&&(u=l.alternate.memoizedState.cachePool.pool),o=null,l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(o=l.memoizedState.cachePool.pool),o!==u&&(l.flags|=2048)),t!==e&&t&&(a.child.flags|=8192),Qo(a,a.updateQueue),ae(a),null);case 4:return Rl(),e===null&&Ki(a.stateNode.containerInfo),ae(a),null;case 10:return ja(a.type),ae(a),null;case 19:if(Ie(ie),l=a.memoizedState,l===null)return ae(a),null;if(u=(a.flags&128)!==0,o=l.rendering,o===null)if(u)iu(l,!1);else{if(ne!==0||e!==null&&(e.flags&128)!==0)for(e=a.child;e!==null;){if(o=kf(e),o!==null){for(a.flags|=128,iu(l,!1),e=o.updateQueue,a.updateQueue=e,Qo(a,e),a.subtreeFlags=0,e=t,t=a.child;t!==null;)ip(t,e),t=t.sibling;return $(ie,ie.current&1|2),V&&Fa(a,l.treeForkCount),a.child}e=e.sibling}l.tail!==null&&We()>zf&&(a.flags|=128,u=!0,iu(l,!1),a.lanes=4194304)}else{if(!u)if(e=kf(o),e!==null){if(a.flags|=128,u=!0,e=e.updateQueue,a.updateQueue=e,Qo(a,e),iu(l,!0),l.tail===null&&l.tailMode==="hidden"&&!o.alternate&&!V)return ae(a),null}else 2*We()-l.renderingStartTime>zf&&t!==536870912&&(a.flags|=128,u=!0,iu(l,!1),a.lanes=4194304);l.isBackwards?(o.sibling=a.child,a.child=o):(e=l.last,e!==null?e.sibling=o:a.child=o,l.last=o)}return l.tail!==null?(e=l.tail,l.rendering=e,l.tail=e.sibling,l.renderingStartTime=We(),e.sibling=null,t=ie.current,$(ie,u?t&1|2:t&1),V&&Fa(a,l.treeForkCount),e):(ae(a),null);case 22:case 23:return Ze(a),wi(),l=a.memoizedState!==null,e!==null?e.memoizedState!==null!==l&&(a.flags|=8192):l&&(a.flags|=8192),l?(t&536870912)!==0&&(a.flags&128)===0&&(ae(a),a.subtreeFlags&6&&(a.flags|=8192)):ae(a),t=a.updateQueue,t!==null&&Qo(a,t.retryQueue),t=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(t=e.memoizedState.cachePool.pool),l=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(l=a.memoizedState.cachePool.pool),l!==t&&(a.flags|=2048),e!==null&&Ie(Xt),null;case 24:return t=null,e!==null&&(t=e.memoizedState.cache),a.memoizedState.cache!==t&&(a.flags|=2048),ja(xe),ae(a),null;case 25:return null;case 30:return null}throw Error(b(156,a.tag))}function Fg(e,a){switch(vi(a),a.tag){case 1:return e=a.flags,e&65536?(a.flags=e&-65537|128,a):null;case 3:return ja(xe),Rl(),e=a.flags,(e&65536)!==0&&(e&128)===0?(a.flags=e&-65537|128,a):null;case 26:case 27:case 5:return gf(a),null;case 31:if(a.memoizedState!==null){if(Ze(a),a.alternate===null)throw Error(b(340));jt()}return e=a.flags,e&65536?(a.flags=e&-65537|128,a):null;case 13:if(Ze(a),e=a.memoizedState,e!==null&&e.dehydrated!==null){if(a.alternate===null)throw Error(b(340));jt()}return e=a.flags,e&65536?(a.flags=e&-65537|128,a):null;case 19:return Ie(ie),null;case 4:return Rl(),null;case 10:return ja(a.type),null;case 22:case 23:return Ze(a),wi(),e!==null&&Ie(Xt),e=a.flags,e&65536?(a.flags=e&-65537|128,a):null;case 24:return ja(xe),null;case 25:return null;default:return null}}function im(e,a){switch(vi(a),a.tag){case 3:ja(xe),Rl();break;case 26:case 27:case 5:gf(a);break;case 4:Rl();break;case 31:a.memoizedState!==null&&Ze(a);break;case 13:Ze(a);break;case 19:Ie(ie);break;case 10:ja(a.type);break;case 22:case 23:Ze(a),wi(),e!==null&&Ie(Xt);break;case 24:ja(xe)}}function $u(e,a){try{var t=a.updateQueue,l=t!==null?t.lastEffect:null;if(l!==null){var u=l.next;t=u;do{if((t.tag&e)===e){l=void 0;var o=t.create,f=t.inst;l=o(),f.destroy=l}t=t.next}while(t!==u)}}catch(d){Y(a,a.return,d)}}function wt(e,a,t){try{var l=a.updateQueue,u=l!==null?l.lastEffect:null;if(u!==null){var o=u.next;l=o;do{if((l.tag&e)===e){var f=l.inst,d=f.destroy;if(d!==void 0){f.destroy=void 0,u=a;var i=t,n=d;try{n()}catch(p){Y(u,i,p)}}}l=l.next}while(l!==o)}}catch(p){Y(a,a.return,p)}}function rm(e){var a=e.updateQueue;if(a!==null){var t=e.stateNode;try{yp(a,t)}catch(l){Y(e,e.return,l)}}}function sm(e,a,t){t.props=Jt(e.type,e.memoizedProps),t.state=e.memoizedState;try{t.componentWillUnmount()}catch(l){Y(e,a,l)}}function ku(e,a){try{var t=e.ref;if(t!==null){switch(e.tag){case 26:case 27:case 5:var l=e.stateNode;break;case 30:l=e.stateNode;break;default:l=e.stateNode}typeof t=="function"?e.refCleanup=t(l):t.current=l}}catch(u){Y(e,a,u)}}function Ta(e,a){var t=e.ref,l=e.refCleanup;if(t!==null)if(typeof l=="function")try{l()}catch(u){Y(e,a,u)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof t=="function")try{t(null)}catch(u){Y(e,a,u)}else t.current=null}function cm(e){var a=e.type,t=e.memoizedProps,l=e.stateNode;try{e:switch(a){case"button":case"input":case"select":case"textarea":t.autoFocus&&l.focus();break e;case"img":t.src?l.src=t.src:t.srcSet&&(l.srcset=t.srcSet)}}catch(u){Y(e,e.return,u)}}function an(e,a,t){try{var l=e.stateNode;d1(l,e.type,t,a),l[Qe]=a}catch(u){Y(e,e.return,u)}}function pm(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&Bt(e.type)||e.tag===4}function tn(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||pm(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&Bt(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Pn(e,a,t){var l=e.tag;if(l===5||l===6)e=e.stateNode,a?(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t).insertBefore(e,a):(a=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.appendChild(e),t=t._reactRootContainer,t!=null||a.onclick!==null||(a.onclick=Xa));else if(l!==4&&(l===27&&Bt(e.type)&&(t=e.stateNode,a=null),e=e.child,e!==null))for(Pn(e,a,t),e=e.sibling;e!==null;)Pn(e,a,t),e=e.sibling}function Bf(e,a,t){var l=e.tag;if(l===5||l===6)e=e.stateNode,a?t.insertBefore(e,a):t.appendChild(e);else if(l!==4&&(l===27&&Bt(e.type)&&(t=e.stateNode),e=e.child,e!==null))for(Bf(e,a,t),e=e.sibling;e!==null;)Bf(e,a,t),e=e.sibling}function mm(e){var a=e.stateNode,t=e.memoizedProps;try{for(var l=e.type,u=a.attributes;u.length;)a.removeAttributeNode(u[0]);De(a,l,t),a[ke]=e,a[Qe]=t}catch(o){Y(e,e.return,o)}}var _a=!1,me=!1,ln=!1,js=typeof WeakSet=="function"?WeakSet:Set,be=null;function _g(e,a){if(e=e.containerInfo,Wn=_f,e=ap(e),Li(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var l=t.getSelection&&t.getSelection();if(l&&l.rangeCount!==0){t=l.anchorNode;var u=l.anchorOffset,o=l.focusNode;l=l.focusOffset;try{t.nodeType,o.nodeType}catch{t=null;break e}var f=0,d=-1,i=-1,n=0,p=0,m=e,r=null;a:for(;;){for(var s;m!==t||u!==0&&m.nodeType!==3||(d=f+u),m!==o||l!==0&&m.nodeType!==3||(i=f+l),m.nodeType===3&&(f+=m.nodeValue.length),(s=m.firstChild)!==null;)r=m,m=s;for(;;){if(m===e)break a;if(r===t&&++n===u&&(d=f),r===o&&++p===l&&(i=f),(s=m.nextSibling)!==null)break;m=r,r=m.parentNode}m=s}t=d===-1||i===-1?null:{start:d,end:i}}else t=null}t=t||{start:0,end:0}}else t=null;for($n={focusedElem:e,selectionRange:t},_f=!1,be=a;be!==null;)if(a=be,e=a.child,(a.subtreeFlags&1028)!==0&&e!==null)e.return=a,be=e;else for(;be!==null;){switch(a=be,o=a.alternate,e=a.flags,a.tag){case 0:if((e&4)!==0&&(e=a.updateQueue,e=e!==null?e.events:null,e!==null))for(t=0;t<e.length;t++)u=e[t],u.ref.impl=u.nextImpl;break;case 11:case 15:break;case 1:if((e&1024)!==0&&o!==null){e=void 0,t=a,u=o.memoizedProps,o=o.memoizedState,l=t.stateNode;try{var L=Jt(t.type,u);e=l.getSnapshotBeforeUpdate(L,o),l.__reactInternalSnapshotBeforeUpdate=e}catch(S){Y(t,t.return,S)}}break;case 3:if((e&1024)!==0){if(e=a.stateNode.containerInfo,t=e.nodeType,t===9)ai(e);else if(t===1)switch(e.nodeName){case"HEAD":case"HTML":case"BODY":ai(e);break;default:e.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if((e&1024)!==0)throw Error(b(163))}if(e=a.sibling,e!==null){e.return=a.return,be=e;break}be=a.return}}function xm(e,a,t){var l=t.flags;switch(t.tag){case 0:case 11:case 15:Na(e,t),l&4&&$u(5,t);break;case 1:if(Na(e,t),l&4)if(e=t.stateNode,a===null)try{e.componentDidMount()}catch(f){Y(t,t.return,f)}else{var u=Jt(t.type,a.memoizedProps);a=a.memoizedState;try{e.componentDidUpdate(u,a,e.__reactInternalSnapshotBeforeUpdate)}catch(f){Y(t,t.return,f)}}l&64&&rm(t),l&512&&ku(t,t.return);break;case 3:if(Na(e,t),l&64&&(e=t.updateQueue,e!==null)){if(a=null,t.child!==null)switch(t.child.tag){case 27:case 5:a=t.child.stateNode;break;case 1:a=t.child.stateNode}try{yp(e,a)}catch(f){Y(t,t.return,f)}}break;case 27:a===null&&l&4&&mm(t);case 26:case 5:Na(e,t),a===null&&l&4&&cm(t),l&512&&ku(t,t.return);break;case 12:Na(e,t);break;case 31:Na(e,t),l&4&&Lm(e,t);break;case 13:Na(e,t),l&4&&ym(e,t),l&64&&(e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(t=Jg.bind(null,t),x1(e,t))));break;case 22:if(l=t.memoizedState!==null||_a,!l){a=a!==null&&a.memoizedState!==null||me,u=_a;var o=me;_a=l,(me=a)&&!o?Ga(e,t,(t.subtreeFlags&8772)!==0):Na(e,t),_a=u,me=o}break;case 30:break;default:Na(e,t)}}function hm(e){var a=e.alternate;a!==null&&(e.alternate=null,hm(a)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(a=e.stateNode,a!==null&&ci(a)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var oe=null,Ve=!1;function Ha(e,a,t){for(t=t.child;t!==null;)gm(e,a,t),t=t.sibling}function gm(e,a,t){if($e&&typeof $e.onCommitFiberUnmount=="function")try{$e.onCommitFiberUnmount(Qu,t)}catch{}switch(t.tag){case 26:me||Ta(t,a),Ha(e,a,t),t.memoizedState?t.memoizedState.count--:t.stateNode&&(t=t.stateNode,t.parentNode.removeChild(t));break;case 27:me||Ta(t,a);var l=oe,u=Ve;Bt(t.type)&&(oe=t.stateNode,Ve=!1),Ha(e,a,t),Tu(t.stateNode),oe=l,Ve=u;break;case 5:me||Ta(t,a);case 6:if(l=oe,u=Ve,oe=null,Ha(e,a,t),oe=l,Ve=u,oe!==null)if(Ve)try{(oe.nodeType===9?oe.body:oe.nodeName==="HTML"?oe.ownerDocument.body:oe).removeChild(t.stateNode)}catch(o){Y(t,a,o)}else try{oe.removeChild(t.stateNode)}catch(o){Y(t,a,o)}break;case 18:oe!==null&&(Ve?(e=oe,nc(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,t.stateNode),Vl(e)):nc(oe,t.stateNode));break;case 4:l=oe,u=Ve,oe=t.stateNode.containerInfo,Ve=!0,Ha(e,a,t),oe=l,Ve=u;break;case 0:case 11:case 14:case 15:wt(2,t,a),me||wt(4,t,a),Ha(e,a,t);break;case 1:me||(Ta(t,a),l=t.stateNode,typeof l.componentWillUnmount=="function"&&sm(t,a,l)),Ha(e,a,t);break;case 21:Ha(e,a,t);break;case 22:me=(l=me)||t.memoizedState!==null,Ha(e,a,t),me=l;break;default:Ha(e,a,t)}}function Lm(e,a){if(a.memoizedState===null&&(e=a.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{Vl(e)}catch(t){Y(a,a.return,t)}}}function ym(e,a){if(a.memoizedState===null&&(e=a.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{Vl(e)}catch(t){Y(a,a.return,t)}}function Vg(e){switch(e.tag){case 31:case 13:case 19:var a=e.stateNode;return a===null&&(a=e.stateNode=new js),a;case 22:return e=e.stateNode,a=e._retryCache,a===null&&(a=e._retryCache=new js),a;default:throw Error(b(435,e.tag))}}function jo(e,a){var t=Vg(e);a.forEach(function(l){if(!t.has(l)){t.add(l);var u=Wg.bind(null,e,l);l.then(u,u)}})}function Fe(e,a){var t=a.deletions;if(t!==null)for(var l=0;l<t.length;l++){var u=t[l],o=e,f=a,d=f;e:for(;d!==null;){switch(d.tag){case 27:if(Bt(d.type)){oe=d.stateNode,Ve=!1;break e}break;case 5:oe=d.stateNode,Ve=!1;break e;case 3:case 4:oe=d.stateNode.containerInfo,Ve=!0;break e}d=d.return}if(oe===null)throw Error(b(160));gm(o,f,u),oe=null,Ve=!1,o=u.alternate,o!==null&&(o.return=null),u.return=null}if(a.subtreeFlags&13886)for(a=a.child;a!==null;)Sm(a,e),a=a.sibling}var ya=null;function Sm(e,a){var t=e.alternate,l=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:Fe(a,e),_e(e),l&4&&(wt(3,e,e.return),$u(3,e),wt(5,e,e.return));break;case 1:Fe(a,e),_e(e),l&512&&(me||t===null||Ta(t,t.return)),l&64&&_a&&(e=e.updateQueue,e!==null&&(l=e.callbacks,l!==null&&(t=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=t===null?l:t.concat(l))));break;case 26:var u=ya;if(Fe(a,e),_e(e),l&512&&(me||t===null||Ta(t,t.return)),l&4){var o=t!==null?t.memoizedState:null;if(l=e.memoizedState,t===null)if(l===null)if(e.stateNode===null){e:{l=e.type,t=e.memoizedProps,u=u.ownerDocument||u;a:switch(l){case"title":o=u.getElementsByTagName("title")[0],(!o||o[Zu]||o[ke]||o.namespaceURI==="http://www.w3.org/2000/svg"||o.hasAttribute("itemprop"))&&(o=u.createElement(l),u.head.insertBefore(o,u.querySelector("head > title"))),De(o,l,t),o[ke]=e,ve(o),l=o;break e;case"link":var f=xc("link","href",u).get(l+(t.href||""));if(f){for(var d=0;d<f.length;d++)if(o=f[d],o.getAttribute("href")===(t.href==null||t.href===""?null:t.href)&&o.getAttribute("rel")===(t.rel==null?null:t.rel)&&o.getAttribute("title")===(t.title==null?null:t.title)&&o.getAttribute("crossorigin")===(t.crossOrigin==null?null:t.crossOrigin)){f.splice(d,1);break a}}o=u.createElement(l),De(o,l,t),u.head.appendChild(o);break;case"meta":if(f=xc("meta","content",u).get(l+(t.content||""))){for(d=0;d<f.length;d++)if(o=f[d],o.getAttribute("content")===(t.content==null?null:""+t.content)&&o.getAttribute("name")===(t.name==null?null:t.name)&&o.getAttribute("property")===(t.property==null?null:t.property)&&o.getAttribute("http-equiv")===(t.httpEquiv==null?null:t.httpEquiv)&&o.getAttribute("charset")===(t.charSet==null?null:t.charSet)){f.splice(d,1);break a}}o=u.createElement(l),De(o,l,t),u.head.appendChild(o);break;default:throw Error(b(468,l))}o[ke]=e,ve(o),l=o}e.stateNode=l}else hc(u,e.type,e.stateNode);else e.stateNode=mc(u,l,e.memoizedProps);else o!==l?(o===null?t.stateNode!==null&&(t=t.stateNode,t.parentNode.removeChild(t)):o.count--,l===null?hc(u,e.type,e.stateNode):mc(u,l,e.memoizedProps)):l===null&&e.stateNode!==null&&an(e,e.memoizedProps,t.memoizedProps)}break;case 27:Fe(a,e),_e(e),l&512&&(me||t===null||Ta(t,t.return)),t!==null&&l&4&&an(e,e.memoizedProps,t.memoizedProps);break;case 5:if(Fe(a,e),_e(e),l&512&&(me||t===null||Ta(t,t.return)),e.flags&32){u=e.stateNode;try{Ol(u,"")}catch(L){Y(e,e.return,L)}}l&4&&e.stateNode!=null&&(u=e.memoizedProps,an(e,u,t!==null?t.memoizedProps:u)),l&1024&&(ln=!0);break;case 6:if(Fe(a,e),_e(e),l&4){if(e.stateNode===null)throw Error(b(162));l=e.memoizedProps,t=e.stateNode;try{t.nodeValue=l}catch(L){Y(e,e.return,L)}}break;case 3:if(cf=null,u=ya,ya=Nf(a.containerInfo),Fe(a,e),ya=u,_e(e),l&4&&t!==null&&t.memoizedState.isDehydrated)try{Vl(a.containerInfo)}catch(L){Y(e,e.return,L)}ln&&(ln=!1,Cm(e));break;case 4:l=ya,ya=Nf(e.stateNode.containerInfo),Fe(a,e),_e(e),ya=l;break;case 12:Fe(a,e),_e(e);break;case 31:Fe(a,e),_e(e),l&4&&(l=e.updateQueue,l!==null&&(e.updateQueue=null,jo(e,l)));break;case 13:Fe(a,e),_e(e),e.child.flags&8192&&e.memoizedState!==null!=(t!==null&&t.memoizedState!==null)&&(ad=We()),l&4&&(l=e.updateQueue,l!==null&&(e.updateQueue=null,jo(e,l)));break;case 22:u=e.memoizedState!==null;var i=t!==null&&t.memoizedState!==null,n=_a,p=me;if(_a=n||u,me=p||i,Fe(a,e),me=p,_a=n,_e(e),l&8192)e:for(a=e.stateNode,a._visibility=u?a._visibility&-2:a._visibility|1,u&&(t===null||i||_a||me||Ft(e)),t=null,a=e;;){if(a.tag===5||a.tag===26){if(t===null){i=t=a;try{if(o=i.stateNode,u)f=o.style,typeof f.setProperty=="function"?f.setProperty("display","none","important"):f.display="none";else{d=i.stateNode;var m=i.memoizedProps.style,r=m!=null&&m.hasOwnProperty("display")?m.display:null;d.style.display=r==null||typeof r=="boolean"?"":(""+r).trim()}}catch(L){Y(i,i.return,L)}}}else if(a.tag===6){if(t===null){i=a;try{i.stateNode.nodeValue=u?"":i.memoizedProps}catch(L){Y(i,i.return,L)}}}else if(a.tag===18){if(t===null){i=a;try{var s=i.stateNode;u?ic(s,!0):ic(i.stateNode,!1)}catch(L){Y(i,i.return,L)}}}else if((a.tag!==22&&a.tag!==23||a.memoizedState===null||a===e)&&a.child!==null){a.child.return=a,a=a.child;continue}if(a===e)break e;for(;a.sibling===null;){if(a.return===null||a.return===e)break e;t===a&&(t=null),a=a.return}t===a&&(t=null),a.sibling.return=a.return,a=a.sibling}l&4&&(l=e.updateQueue,l!==null&&(t=l.retryQueue,t!==null&&(l.retryQueue=null,jo(e,t))));break;case 19:Fe(a,e),_e(e),l&4&&(l=e.updateQueue,l!==null&&(e.updateQueue=null,jo(e,l)));break;case 30:break;case 21:break;default:Fe(a,e),_e(e)}}function _e(e){var a=e.flags;if(a&2){try{for(var t,l=e.return;l!==null;){if(pm(l)){t=l;break}l=l.return}if(t==null)throw Error(b(160));switch(t.tag){case 27:var u=t.stateNode,o=tn(e);Bf(e,o,u);break;case 5:var f=t.stateNode;t.flags&32&&(Ol(f,""),t.flags&=-33);var d=tn(e);Bf(e,d,f);break;case 3:case 4:var i=t.stateNode.containerInfo,n=tn(e);Pn(e,n,i);break;default:throw Error(b(161))}}catch(p){Y(e,e.return,p)}e.flags&=-3}a&4096&&(e.flags&=-4097)}function Cm(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var a=e;Cm(a),a.tag===5&&a.flags&1024&&a.stateNode.reset(),e=e.sibling}}function Na(e,a){if(a.subtreeFlags&8772)for(a=a.child;a!==null;)xm(e,a.alternate,a),a=a.sibling}function Ft(e){for(e=e.child;e!==null;){var a=e;switch(a.tag){case 0:case 11:case 14:case 15:wt(4,a,a.return),Ft(a);break;case 1:Ta(a,a.return);var t=a.stateNode;typeof t.componentWillUnmount=="function"&&sm(a,a.return,t),Ft(a);break;case 27:Tu(a.stateNode);case 26:case 5:Ta(a,a.return),Ft(a);break;case 22:a.memoizedState===null&&Ft(a);break;case 30:Ft(a);break;default:Ft(a)}e=e.sibling}}function Ga(e,a,t){for(t=t&&(a.subtreeFlags&8772)!==0,a=a.child;a!==null;){var l=a.alternate,u=e,o=a,f=o.flags;switch(o.tag){case 0:case 11:case 15:Ga(u,o,t),$u(4,o);break;case 1:if(Ga(u,o,t),l=o,u=l.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(n){Y(l,l.return,n)}if(l=o,u=l.updateQueue,u!==null){var d=l.stateNode;try{var i=u.shared.hiddenCallbacks;if(i!==null)for(u.shared.hiddenCallbacks=null,u=0;u<i.length;u++)Lp(i[u],d)}catch(n){Y(l,l.return,n)}}t&&f&64&&rm(o),ku(o,o.return);break;case 27:mm(o);case 26:case 5:Ga(u,o,t),t&&l===null&&f&4&&cm(o),ku(o,o.return);break;case 12:Ga(u,o,t);break;case 31:Ga(u,o,t),t&&f&4&&Lm(u,o);break;case 13:Ga(u,o,t),t&&f&4&&ym(u,o);break;case 22:o.memoizedState===null&&Ga(u,o,t),ku(o,o.return);break;case 30:break;default:Ga(u,o,t)}a=a.sibling}}function Xi(e,a){var t=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(t=e.memoizedState.cachePool.pool),e=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(e=a.memoizedState.cachePool.pool),e!==t&&(e!=null&&e.refCount++,t!=null&&Ju(t))}function Pi(e,a){e=null,a.alternate!==null&&(e=a.alternate.memoizedState.cache),a=a.memoizedState.cache,a!==e&&(a.refCount++,e!=null&&Ju(e))}function La(e,a,t,l){if(a.subtreeFlags&10256)for(a=a.child;a!==null;)bm(e,a,t,l),a=a.sibling}function bm(e,a,t,l){var u=a.flags;switch(a.tag){case 0:case 11:case 15:La(e,a,t,l),u&2048&&$u(9,a);break;case 1:La(e,a,t,l);break;case 3:La(e,a,t,l),u&2048&&(e=null,a.alternate!==null&&(e=a.alternate.memoizedState.cache),a=a.memoizedState.cache,a!==e&&(a.refCount++,e!=null&&Ju(e)));break;case 12:if(u&2048){La(e,a,t,l),e=a.stateNode;try{var o=a.memoizedProps,f=o.id,d=o.onPostCommit;typeof d=="function"&&d(f,a.alternate===null?"mount":"update",e.passiveEffectDuration,-0)}catch(i){Y(a,a.return,i)}}else La(e,a,t,l);break;case 31:La(e,a,t,l);break;case 13:La(e,a,t,l);break;case 23:break;case 22:o=a.stateNode,f=a.alternate,a.memoizedState!==null?o._visibility&2?La(e,a,t,l):Mu(e,a):o._visibility&2?La(e,a,t,l):(o._visibility|=2,cl(e,a,t,l,(a.subtreeFlags&10256)!==0||!1)),u&2048&&Xi(f,a);break;case 24:La(e,a,t,l),u&2048&&Pi(a.alternate,a);break;default:La(e,a,t,l)}}function cl(e,a,t,l,u){for(u=u&&((a.subtreeFlags&10256)!==0||!1),a=a.child;a!==null;){var o=e,f=a,d=t,i=l,n=f.flags;switch(f.tag){case 0:case 11:case 15:cl(o,f,d,i,u),$u(8,f);break;case 23:break;case 22:var p=f.stateNode;f.memoizedState!==null?p._visibility&2?cl(o,f,d,i,u):Mu(o,f):(p._visibility|=2,cl(o,f,d,i,u)),u&&n&2048&&Xi(f.alternate,f);break;case 24:cl(o,f,d,i,u),u&&n&2048&&Pi(f.alternate,f);break;default:cl(o,f,d,i,u)}a=a.sibling}}function Mu(e,a){if(a.subtreeFlags&10256)for(a=a.child;a!==null;){var t=e,l=a,u=l.flags;switch(l.tag){case 22:Mu(t,l),u&2048&&Xi(l.alternate,l);break;case 24:Mu(t,l),u&2048&&Pi(l.alternate,l);break;default:Mu(t,l)}a=a.sibling}}var gu=8192;function sl(e,a,t){if(e.subtreeFlags&gu)for(e=e.child;e!==null;)vm(e,a,t),e=e.sibling}function vm(e,a,t){switch(e.tag){case 26:sl(e,a,t),e.flags&gu&&e.memoizedState!==null&&M1(t,ya,e.memoizedState,e.memoizedProps);break;case 5:sl(e,a,t);break;case 3:case 4:var l=ya;ya=Nf(e.stateNode.containerInfo),sl(e,a,t),ya=l;break;case 22:e.memoizedState===null&&(l=e.alternate,l!==null&&l.memoizedState!==null?(l=gu,gu=16777216,sl(e,a,t),gu=l):sl(e,a,t));break;default:sl(e,a,t)}}function Im(e){var a=e.alternate;if(a!==null&&(e=a.child,e!==null)){a.child=null;do a=e.sibling,e.sibling=null,e=a;while(e!==null)}}function ru(e){var a=e.deletions;if((e.flags&16)!==0){if(a!==null)for(var t=0;t<a.length;t++){var l=a[t];be=l,km(l,e)}Im(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)Am(e),e=e.sibling}function Am(e){switch(e.tag){case 0:case 11:case 15:ru(e),e.flags&2048&&wt(9,e,e.return);break;case 3:ru(e);break;case 12:ru(e);break;case 22:var a=e.stateNode;e.memoizedState!==null&&a._visibility&2&&(e.return===null||e.return.tag!==13)?(a._visibility&=-3,rf(e)):ru(e);break;default:ru(e)}}function rf(e){var a=e.deletions;if((e.flags&16)!==0){if(a!==null)for(var t=0;t<a.length;t++){var l=a[t];be=l,km(l,e)}Im(e)}for(e=e.child;e!==null;){switch(a=e,a.tag){case 0:case 11:case 15:wt(8,a,a.return),rf(a);break;case 22:t=a.stateNode,t._visibility&2&&(t._visibility&=-3,rf(a));break;default:rf(a)}e=e.sibling}}function km(e,a){for(;be!==null;){var t=be;switch(t.tag){case 0:case 11:case 15:wt(8,t,a);break;case 23:case 22:if(t.memoizedState!==null&&t.memoizedState.cachePool!==null){var l=t.memoizedState.cachePool.pool;l!=null&&l.refCount++}break;case 24:Ju(t.memoizedState.cache)}if(l=t.child,l!==null)l.return=t,be=l;else e:for(t=e;be!==null;){l=be;var u=l.sibling,o=l.return;if(hm(l),l===t){be=null;break e}if(u!==null){u.return=o,be=u;break e}be=o}}}var Xg={getCacheForType:function(e){var a=we(xe),t=a.data.get(e);return t===void 0&&(t=e(),a.data.set(e,t)),t},cacheSignal:function(){return we(xe).controller.signal}},Pg=typeof WeakMap=="function"?WeakMap:Map,X=0,W=null,F=null,_=0,j=0,Ye=null,mt=!1,Yl=!1,Qi=!1,$a=0,ne=0,Dt=0,Qt=0,ji=0,Je=0,Nl=0,wu=null,Xe=null,Qn=!1,ad=0,Mm=0,zf=1/0,Rf=null,Ct=null,Le=0,bt=null,Gl=null,Ya=0,jn=0,Yn=null,wm=null,Du=0,Zn=null;function aa(){return(X&2)!==0&&_!==0?_&-_:O.T!==null?Zi():Ec()}function Dm(){if(Je===0)if((_&536870912)===0||V){var e=Eo;Eo<<=1,(Eo&3932160)===0&&(Eo=262144),Je=e}else Je=536870912;return e=la.current,e!==null&&(e.flags|=32),Je}function Pe(e,a,t){(e===W&&(j===2||j===9)||e.cancelPendingCommit!==null)&&(Fl(e,0),xt(e,_,Je,!1)),Yu(e,t),((X&2)===0||e!==W)&&(e===W&&((X&2)===0&&(Qt|=t),ne===4&&xt(e,_,Je,!1)),Ra(e))}function Tm(e,a,t){if((X&6)!==0)throw Error(b(327));var l=!t&&(a&127)===0&&(a&e.expiredLanes)===0||ju(e,a),u=l?Yg(e,a):un(e,a,!0),o=l;do{if(u===0){Yl&&!l&&xt(e,a,0,!1);break}else{if(t=e.current.alternate,o&&!Qg(t)){u=un(e,a,!1),o=!1;continue}if(u===2){if(o=a,e.errorRecoveryDisabledLanes&o)var f=0;else f=e.pendingLanes&-536870913,f=f!==0?f:f&536870912?536870912:0;if(f!==0){a=f;e:{var d=e;u=wu;var i=d.current.memoizedState.isDehydrated;if(i&&(Fl(d,f).flags|=256),f=un(d,f,!1),f!==2){if(Qi&&!i){d.errorRecoveryDisabledLanes|=o,Qt|=o,u=4;break e}o=Xe,Xe=u,o!==null&&(Xe===null?Xe=o:Xe.push.apply(Xe,o))}u=f}if(o=!1,u!==2)continue}}if(u===1){Fl(e,0),xt(e,a,0,!0);break}e:{switch(l=e,o=u,o){case 0:case 1:throw Error(b(345));case 4:if((a&4194048)!==a)break;case 6:xt(l,a,Je,!mt);break e;case 2:Xe=null;break;case 3:case 5:break;default:throw Error(b(329))}if((a&62914560)===a&&(u=ad+300-We(),10<u)){if(xt(l,a,Je,!mt),Xf(l,0,!0)!==0)break e;Ya=a,l.timeoutHandle=Km(Ys.bind(null,l,t,Xe,Rf,Qn,a,Je,Qt,Nl,mt,o,"Throttled",-0,0),u);break e}Ys(l,t,Xe,Rf,Qn,a,Je,Qt,Nl,mt,o,null,-0,0)}}break}while(!0);Ra(e)}function Ys(e,a,t,l,u,o,f,d,i,n,p,m,r,s){if(e.timeoutHandle=-1,m=a.subtreeFlags,m&8192||(m&16785408)===16785408){m={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Xa},vm(a,o,m);var L=(o&62914560)===o?ad-We():(o&4194048)===o?Mm-We():0;if(L=w1(m,L),L!==null){Ya=o,e.cancelPendingCommit=L(Ks.bind(null,e,a,o,t,l,u,f,d,i,p,m,null,r,s)),xt(e,o,f,!n);return}}Ks(e,a,o,t,l,u,f,d,i)}function Qg(e){for(var a=e;;){var t=a.tag;if((t===0||t===11||t===15)&&a.flags&16384&&(t=a.updateQueue,t!==null&&(t=t.stores,t!==null)))for(var l=0;l<t.length;l++){var u=t[l],o=u.getSnapshot;u=u.value;try{if(!ta(o(),u))return!1}catch{return!1}}if(t=a.child,a.subtreeFlags&16384&&t!==null)t.return=a,a=t;else{if(a===e)break;for(;a.sibling===null;){if(a.return===null||a.return===e)return!0;a=a.return}a.sibling.return=a.return,a=a.sibling}}return!0}function xt(e,a,t,l){a&=~ji,a&=~Qt,e.suspendedLanes|=a,e.pingedLanes&=~a,l&&(e.warmLanes|=a),l=e.expirationTimes;for(var u=a;0<u;){var o=31-ea(u),f=1<<o;l[o]=-1,u&=~f}t!==0&&qc(e,t,a)}function td(){return(X&6)===0?(eo(0,!1),!1):!0}function Yi(){if(F!==null){if(j===0)var e=F.return;else e=F,Pa=tl=null,Ri(e),Tl=null,Eu=0,e=F;for(;e!==null;)im(e.alternate,e),e=e.return;F=null}}function Fl(e,a){var t=e.timeoutHandle;t!==-1&&(e.timeoutHandle=-1,r1(t)),t=e.cancelPendingCommit,t!==null&&(e.cancelPendingCommit=null,t()),Ya=0,Yi(),W=e,F=t=Qa(e.current,null),_=a,j=0,Ye=null,mt=!1,Yl=ju(e,a),Qi=!1,Nl=Je=ji=Qt=Dt=ne=0,Xe=wu=null,Qn=!1,(a&8)!==0&&(a|=a&32);var l=e.entangledLanes;if(l!==0)for(e=e.entanglements,l&=a;0<l;){var u=31-ea(l),o=1<<u;a|=e[u],l&=~o}return $a=a,Yf(),t}function Bm(e,a){H=null,O.H=Nu,a===jl||a===Kf?(a=ks(),j=3):a===ki?(a=ks(),j=4):j=a===_i?8:a!==null&&typeof a=="object"&&typeof a.then=="function"?6:1,Ye=a,F===null&&(ne=1,Df(e,sa(a,e.current)))}function zm(){var e=la.current;return e===null?!0:(_&4194048)===_?pa===null:(_&62914560)===_||(_&536870912)!==0?e===pa:!1}function Rm(){var e=O.H;return O.H=Nu,e===null?Nu:e}function qm(){var e=O.A;return O.A=Xg,e}function qf(){ne=4,mt||(_&4194048)!==_&&la.current!==null||(Yl=!0),(Dt&134217727)===0&&(Qt&134217727)===0||W===null||xt(W,_,Je,!1)}function un(e,a,t){var l=X;X|=2;var u=Rm(),o=qm();(W!==e||_!==a)&&(Rf=null,Fl(e,a)),a=!1;var f=ne;e:do try{if(j!==0&&F!==null){var d=F,i=Ye;switch(j){case 8:Yi(),f=6;break e;case 3:case 2:case 9:case 6:la.current===null&&(a=!0);var n=j;if(j=0,Ye=null,Al(e,d,i,n),t&&Yl){f=0;break e}break;default:n=j,j=0,Ye=null,Al(e,d,i,n)}}jg(),f=ne;break}catch(p){Bm(e,p)}while(!0);return a&&e.shellSuspendCounter++,Pa=tl=null,X=l,O.H=u,O.A=o,F===null&&(W=null,_=0,Yf()),f}function jg(){for(;F!==null;)Om(F)}function Yg(e,a){var t=X;X|=2;var l=Rm(),u=qm();W!==e||_!==a?(Rf=null,zf=We()+500,Fl(e,a)):Yl=ju(e,a);e:do try{if(j!==0&&F!==null){a=F;var o=Ye;a:switch(j){case 1:j=0,Ye=null,Al(e,a,o,1);break;case 2:case 9:if(As(o)){j=0,Ye=null,Zs(a);break}a=function(){j!==2&&j!==9||W!==e||(j=7),Ra(e)},o.then(a,a);break e;case 3:j=7;break e;case 4:j=5;break e;case 7:As(o)?(j=0,Ye=null,Zs(a)):(j=0,Ye=null,Al(e,a,o,7));break;case 5:var f=null;switch(F.tag){case 26:f=F.memoizedState;case 5:case 27:var d=F;if(f?ax(f):d.stateNode.complete){j=0,Ye=null;var i=d.sibling;if(i!==null)F=i;else{var n=d.return;n!==null?(F=n,ld(n)):F=null}break a}}j=0,Ye=null,Al(e,a,o,5);break;case 6:j=0,Ye=null,Al(e,a,o,6);break;case 8:Yi(),ne=6;break e;default:throw Error(b(462))}}Zg();break}catch(p){Bm(e,p)}while(!0);return Pa=tl=null,O.H=l,O.A=u,X=t,F!==null?0:(W=null,_=0,Yf(),ne)}function Zg(){for(;F!==null&&!Lh();)Om(F)}function Om(e){var a=nm(e.alternate,e,$a);e.memoizedProps=e.pendingProps,a===null?ld(e):F=a}function Zs(e){var a=e,t=a.alternate;switch(a.tag){case 15:case 0:a=_s(t,a,a.pendingProps,a.type,void 0,_);break;case 11:a=_s(t,a,a.pendingProps,a.type.render,a.ref,_);break;case 5:Ri(a);default:im(t,a),a=F=ip(a,$a),a=nm(t,a,$a)}e.memoizedProps=e.pendingProps,a===null?ld(e):F=a}function Al(e,a,t,l){Pa=tl=null,Ri(a),Tl=null,Eu=0;var u=a.return;try{if(Eg(e,u,a,t,_)){ne=1,Df(e,sa(t,e.current)),F=null;return}}catch(o){if(u!==null)throw F=u,o;ne=1,Df(e,sa(t,e.current)),F=null;return}a.flags&32768?(V||l===1?e=!0:Yl||(_&536870912)!==0?e=!1:(mt=e=!0,(l===2||l===9||l===3||l===6)&&(l=la.current,l!==null&&l.tag===13&&(l.flags|=16384))),Um(a,e)):ld(a)}function ld(e){var a=e;do{if((a.flags&32768)!==0){Um(a,mt);return}e=a.return;var t=Gg(a.alternate,a,$a);if(t!==null){F=t;return}if(a=a.sibling,a!==null){F=a;return}F=a=e}while(a!==null);ne===0&&(ne=5)}function Um(e,a){do{var t=Fg(e.alternate,e);if(t!==null){t.flags&=32767,F=t;return}if(t=e.return,t!==null&&(t.flags|=32768,t.subtreeFlags=0,t.deletions=null),!a&&(e=e.sibling,e!==null)){F=e;return}F=e=t}while(e!==null);ne=6,F=null}function Ks(e,a,t,l,u,o,f,d,i){e.cancelPendingCommit=null;do ud();while(Le!==0);if((X&6)!==0)throw Error(b(327));if(a!==null){if(a===e.current)throw Error(b(177));if(o=a.lanes|a.childLanes,o|=yi,wh(e,t,o,f,d,i),e===W&&(F=W=null,_=0),Gl=a,bt=e,Ya=t,jn=o,Yn=u,wm=l,(a.subtreeFlags&10256)!==0||(a.flags&10256)!==0?(e.callbackNode=null,e.callbackPriority=0,$g(Lf,function(){return Fm(),null})):(e.callbackNode=null,e.callbackPriority=0),l=(a.flags&13878)!==0,(a.subtreeFlags&13878)!==0||l){l=O.T,O.T=null,u=P.p,P.p=2,f=X,X|=4;try{_g(e,a,t)}finally{X=f,P.p=u,O.T=l}}Le=1,Em(),Hm(),Nm()}}function Em(){if(Le===1){Le=0;var e=bt,a=Gl,t=(a.flags&13878)!==0;if((a.subtreeFlags&13878)!==0||t){t=O.T,O.T=null;var l=P.p;P.p=2;var u=X;X|=4;try{Sm(a,e);var o=$n,f=ap(e.containerInfo),d=o.focusedElem,i=o.selectionRange;if(f!==d&&d&&d.ownerDocument&&ep(d.ownerDocument.documentElement,d)){if(i!==null&&Li(d)){var n=i.start,p=i.end;if(p===void 0&&(p=n),"selectionStart"in d)d.selectionStart=n,d.selectionEnd=Math.min(p,d.value.length);else{var m=d.ownerDocument||document,r=m&&m.defaultView||window;if(r.getSelection){var s=r.getSelection(),L=d.textContent.length,S=Math.min(i.start,L),T=i.end===void 0?S:Math.min(i.end,L);!s.extend&&S>T&&(f=T,T=S,S=f);var x=Ls(d,S),c=Ls(d,T);if(x&&c&&(s.rangeCount!==1||s.anchorNode!==x.node||s.anchorOffset!==x.offset||s.focusNode!==c.node||s.focusOffset!==c.offset)){var h=m.createRange();h.setStart(x.node,x.offset),s.removeAllRanges(),S>T?(s.addRange(h),s.extend(c.node,c.offset)):(h.setEnd(c.node,c.offset),s.addRange(h))}}}}for(m=[],s=d;s=s.parentNode;)s.nodeType===1&&m.push({element:s,left:s.scrollLeft,top:s.scrollTop});for(typeof d.focus=="function"&&d.focus(),d=0;d<m.length;d++){var g=m[d];g.element.scrollLeft=g.left,g.element.scrollTop=g.top}}_f=!!Wn,$n=Wn=null}finally{X=u,P.p=l,O.T=t}}e.current=a,Le=2}}function Hm(){if(Le===2){Le=0;var e=bt,a=Gl,t=(a.flags&8772)!==0;if((a.subtreeFlags&8772)!==0||t){t=O.T,O.T=null;var l=P.p;P.p=2;var u=X;X|=4;try{xm(e,a.alternate,a)}finally{X=u,P.p=l,O.T=t}}Le=3}}function Nm(){if(Le===4||Le===3){Le=0,yh();var e=bt,a=Gl,t=Ya,l=wm;(a.subtreeFlags&10256)!==0||(a.flags&10256)!==0?Le=5:(Le=0,Gl=bt=null,Gm(e,e.pendingLanes));var u=e.pendingLanes;if(u===0&&(Ct=null),si(t),a=a.stateNode,$e&&typeof $e.onCommitFiberRoot=="function")try{$e.onCommitFiberRoot(Qu,a,void 0,(a.current.flags&128)===128)}catch{}if(l!==null){a=O.T,u=P.p,P.p=2,O.T=null;try{for(var o=e.onRecoverableError,f=0;f<l.length;f++){var d=l[f];o(d.value,{componentStack:d.stack})}}finally{O.T=a,P.p=u}}(Ya&3)!==0&&ud(),Ra(e),u=e.pendingLanes,(t&261930)!==0&&(u&42)!==0?e===Zn?Du++:(Du=0,Zn=e):Du=0,eo(0,!1)}}function Gm(e,a){(e.pooledCacheLanes&=a)===0&&(a=e.pooledCache,a!=null&&(e.pooledCache=null,Ju(a)))}function ud(){return Em(),Hm(),Nm(),Fm()}function Fm(){if(Le!==5)return!1;var e=bt,a=jn;jn=0;var t=si(Ya),l=O.T,u=P.p;try{P.p=32>t?32:t,O.T=null,t=Yn,Yn=null;var o=bt,f=Ya;if(Le=0,Gl=bt=null,Ya=0,(X&6)!==0)throw Error(b(331));var d=X;if(X|=4,Am(o.current),bm(o,o.current,f,t),X=d,eo(0,!1),$e&&typeof $e.onPostCommitFiberRoot=="function")try{$e.onPostCommitFiberRoot(Qu,o)}catch{}return!0}finally{P.p=u,O.T=l,Gm(e,a)}}function Js(e,a,t){a=sa(t,a),a=_n(e.stateNode,a,2),e=St(e,a,2),e!==null&&(Yu(e,2),Ra(e))}function Y(e,a,t){if(e.tag===3)Js(e,e,t);else for(;a!==null;){if(a.tag===3){Js(a,e,t);break}else if(a.tag===1){var l=a.stateNode;if(typeof a.type.getDerivedStateFromError=="function"||typeof l.componentDidCatch=="function"&&(Ct===null||!Ct.has(l))){e=sa(t,e),t=tm(2),l=St(a,t,2),l!==null&&(lm(t,l,a,e),Yu(l,2),Ra(l));break}}a=a.return}}function on(e,a,t){var l=e.pingCache;if(l===null){l=e.pingCache=new Pg;var u=new Set;l.set(a,u)}else u=l.get(a),u===void 0&&(u=new Set,l.set(a,u));u.has(t)||(Qi=!0,u.add(t),e=Kg.bind(null,e,a,t),a.then(e,e))}function Kg(e,a,t){var l=e.pingCache;l!==null&&l.delete(a),e.pingedLanes|=e.suspendedLanes&t,e.warmLanes&=~t,W===e&&(_&t)===t&&(ne===4||ne===3&&(_&62914560)===_&&300>We()-ad?(X&2)===0&&Fl(e,0):ji|=t,Nl===_&&(Nl=0)),Ra(e)}function _m(e,a){a===0&&(a=Rc()),e=al(e,a),e!==null&&(Yu(e,a),Ra(e))}function Jg(e){var a=e.memoizedState,t=0;a!==null&&(t=a.retryLane),_m(e,t)}function Wg(e,a){var t=0;switch(e.tag){case 31:case 13:var l=e.stateNode,u=e.memoizedState;u!==null&&(t=u.retryLane);break;case 19:l=e.stateNode;break;case 22:l=e.stateNode._retryCache;break;default:throw Error(b(314))}l!==null&&l.delete(a),_m(e,t)}function $g(e,a){return ii(e,a)}var Of=null,pl=null,Kn=!1,Uf=!1,fn=!1,ht=0;function Ra(e){e!==pl&&e.next===null&&(pl===null?Of=pl=e:pl=pl.next=e),Uf=!0,Kn||(Kn=!0,a1())}function eo(e,a){if(!fn&&Uf){fn=!0;do for(var t=!1,l=Of;l!==null;){if(!a)if(e!==0){var u=l.pendingLanes;if(u===0)var o=0;else{var f=l.suspendedLanes,d=l.pingedLanes;o=(1<<31-ea(42|e)+1)-1,o&=u&~(f&~d),o=o&201326741?o&201326741|1:o?o|2:0}o!==0&&(t=!0,Ws(l,o))}else o=_,o=Xf(l,l===W?o:0,l.cancelPendingCommit!==null||l.timeoutHandle!==-1),(o&3)===0||ju(l,o)||(t=!0,Ws(l,o));l=l.next}while(t);fn=!1}}function e1(){Vm()}function Vm(){Uf=Kn=!1;var e=0;ht!==0&&i1()&&(e=ht);for(var a=We(),t=null,l=Of;l!==null;){var u=l.next,o=Xm(l,a);o===0?(l.next=null,t===null?Of=u:t.next=u,u===null&&(pl=t)):(t=l,(e!==0||(o&3)!==0)&&(Uf=!0)),l=u}Le!==0&&Le!==5||eo(e,!1),ht!==0&&(ht=0)}function Xm(e,a){for(var t=e.suspendedLanes,l=e.pingedLanes,u=e.expirationTimes,o=e.pendingLanes&-62914561;0<o;){var f=31-ea(o),d=1<<f,i=u[f];i===-1?((d&t)===0||(d&l)!==0)&&(u[f]=Mh(d,a)):i<=a&&(e.expiredLanes|=d),o&=~d}if(a=W,t=_,t=Xf(e,e===a?t:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),l=e.callbackNode,t===0||e===a&&(j===2||j===9)||e.cancelPendingCommit!==null)return l!==null&&l!==null&&Od(l),e.callbackNode=null,e.callbackPriority=0;if((t&3)===0||ju(e,t)){if(a=t&-t,a===e.callbackPriority)return a;switch(l!==null&&Od(l),si(t)){case 2:case 8:t=Bc;break;case 32:t=Lf;break;case 268435456:t=zc;break;default:t=Lf}return l=Pm.bind(null,e),t=ii(t,l),e.callbackPriority=a,e.callbackNode=t,a}return l!==null&&l!==null&&Od(l),e.callbackPriority=2,e.callbackNode=null,2}function Pm(e,a){if(Le!==0&&Le!==5)return e.callbackNode=null,e.callbackPriority=0,null;var t=e.callbackNode;if(ud()&&e.callbackNode!==t)return null;var l=_;return l=Xf(e,e===W?l:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),l===0?null:(Tm(e,l,a),Xm(e,We()),e.callbackNode!=null&&e.callbackNode===t?Pm.bind(null,e):null)}function Ws(e,a){if(ud())return null;Tm(e,a,!0)}function a1(){s1(function(){(X&6)!==0?ii(Tc,e1):Vm()})}function Zi(){if(ht===0){var e=Ul;e===0&&(e=Uo,Uo<<=1,(Uo&261888)===0&&(Uo=256)),ht=e}return ht}function $s(e){return e==null||typeof e=="symbol"||typeof e=="boolean"?null:typeof e=="function"?e:ef(""+e)}function ec(e,a){var t=a.ownerDocument.createElement("input");return t.name=a.name,t.value=a.value,e.id&&t.setAttribute("form",e.id),a.parentNode.insertBefore(t,a),e=new FormData(e),t.parentNode.removeChild(t),e}function t1(e,a,t,l,u){if(a==="submit"&&t&&t.stateNode===u){var o=$s((u[Qe]||null).action),f=l.submitter;f&&(a=(a=f[Qe]||null)?$s(a.formAction):f.getAttribute("formAction"),a!==null&&(o=a,f=null));var d=new Pf("action","action",null,l,u);e.push({event:d,listeners:[{instance:null,listener:function(){if(l.defaultPrevented){if(ht!==0){var i=f?ec(u,f):new FormData(u);Gn(t,{pending:!0,data:i,method:u.method,action:o},null,i)}}else typeof o=="function"&&(d.preventDefault(),i=f?ec(u,f):new FormData(u),Gn(t,{pending:!0,data:i,method:u.method,action:o},o,i))},currentTarget:u}]})}}for(Yo=0;Yo<wn.length;Yo++)Zo=wn[Yo],ac=Zo.toLowerCase(),tc=Zo[0].toUpperCase()+Zo.slice(1),Sa(ac,"on"+tc);var Zo,ac,tc,Yo;Sa(lp,"onAnimationEnd");Sa(up,"onAnimationIteration");Sa(op,"onAnimationStart");Sa("dblclick","onDoubleClick");Sa("focusin","onFocus");Sa("focusout","onBlur");Sa(Sg,"onTransitionRun");Sa(Cg,"onTransitionStart");Sa(bg,"onTransitionCancel");Sa(fp,"onTransitionEnd");ql("onMouseEnter",["mouseout","mouseover"]);ql("onMouseLeave",["mouseout","mouseover"]);ql("onPointerEnter",["pointerout","pointerover"]);ql("onPointerLeave",["pointerout","pointerover"]);Wt("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Wt("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Wt("onBeforeInput",["compositionend","keypress","textInput","paste"]);Wt("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Wt("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Wt("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Gu="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),l1=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Gu));function Qm(e,a){a=(a&4)!==0;for(var t=0;t<e.length;t++){var l=e[t],u=l.event;l=l.listeners;e:{var o=void 0;if(a)for(var f=l.length-1;0<=f;f--){var d=l[f],i=d.instance,n=d.currentTarget;if(d=d.listener,i!==o&&u.isPropagationStopped())break e;o=d,u.currentTarget=n;try{o(u)}catch(p){Sf(p)}u.currentTarget=null,o=i}else for(f=0;f<l.length;f++){if(d=l[f],i=d.instance,n=d.currentTarget,d=d.listener,i!==o&&u.isPropagationStopped())break e;o=d,u.currentTarget=n;try{o(u)}catch(p){Sf(p)}u.currentTarget=null,o=i}}}}function G(e,a){var t=a[Sn];t===void 0&&(t=a[Sn]=new Set);var l=e+"__bubble";t.has(l)||(jm(a,e,2,!1),t.add(l))}function dn(e,a,t){var l=0;a&&(l|=4),jm(t,e,l,a)}var Ko="_reactListening"+Math.random().toString(36).slice(2);function Ki(e){if(!e[Ko]){e[Ko]=!0,Hc.forEach(function(t){t!=="selectionchange"&&(l1.has(t)||dn(t,!1,e),dn(t,!0,e))});var a=e.nodeType===9?e:e.ownerDocument;a===null||a[Ko]||(a[Ko]=!0,dn("selectionchange",!1,a))}}function jm(e,a,t,l){switch(fx(a)){case 2:var u=B1;break;case 8:u=z1;break;default:u=er}t=u.bind(null,a,t,e),u=void 0,!An||a!=="touchstart"&&a!=="touchmove"&&a!=="wheel"||(u=!0),l?u!==void 0?e.addEventListener(a,t,{capture:!0,passive:u}):e.addEventListener(a,t,!0):u!==void 0?e.addEventListener(a,t,{passive:u}):e.addEventListener(a,t,!1)}function nn(e,a,t,l,u){var o=l;if((a&1)===0&&(a&2)===0&&l!==null)e:for(;;){if(l===null)return;var f=l.tag;if(f===3||f===4){var d=l.stateNode.containerInfo;if(d===u)break;if(f===4)for(f=l.return;f!==null;){var i=f.tag;if((i===3||i===4)&&f.stateNode.containerInfo===u)return;f=f.return}for(;d!==null;){if(f=hl(d),f===null)return;if(i=f.tag,i===5||i===6||i===26||i===27){l=o=f;continue e}d=d.parentNode}}l=l.return}Qc(function(){var n=o,p=mi(t),m=[];e:{var r=dp.get(e);if(r!==void 0){var s=Pf,L=e;switch(e){case"keypress":if(tf(t)===0)break e;case"keydown":case"keyup":s=Wh;break;case"focusin":L="focus",s=Gd;break;case"focusout":L="blur",s=Gd;break;case"beforeblur":case"afterblur":s=Gd;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":s=is;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":s=Gh;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":s=ag;break;case lp:case up:case op:s=Vh;break;case fp:s=lg;break;case"scroll":case"scrollend":s=Hh;break;case"wheel":s=og;break;case"copy":case"cut":case"paste":s=Ph;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":s=ss;break;case"toggle":case"beforetoggle":s=dg}var S=(a&4)!==0,T=!S&&(e==="scroll"||e==="scrollend"),x=S?r!==null?r+"Capture":null:r;S=[];for(var c=n,h;c!==null;){var g=c;if(h=g.stateNode,g=g.tag,g!==5&&g!==26&&g!==27||h===null||x===null||(g=zu(c,x),g!=null&&S.push(Fu(c,g,h))),T)break;c=c.return}0<S.length&&(r=new s(r,L,null,t,p),m.push({event:r,listeners:S}))}}if((a&7)===0){e:{if(r=e==="mouseover"||e==="pointerover",s=e==="mouseout"||e==="pointerout",r&&t!==In&&(L=t.relatedTarget||t.fromElement)&&(hl(L)||L[Xl]))break e;if((s||r)&&(r=p.window===p?p:(r=p.ownerDocument)?r.defaultView||r.parentWindow:window,s?(L=t.relatedTarget||t.toElement,s=n,L=L?hl(L):null,L!==null&&(T=Pu(L),S=L.tag,L!==T||S!==5&&S!==27&&S!==6)&&(L=null)):(s=null,L=n),s!==L)){if(S=is,g="onMouseLeave",x="onMouseEnter",c="mouse",(e==="pointerout"||e==="pointerover")&&(S=ss,g="onPointerLeave",x="onPointerEnter",c="pointer"),T=s==null?r:xu(s),h=L==null?r:xu(L),r=new S(g,c+"leave",s,t,p),r.target=T,r.relatedTarget=h,g=null,hl(p)===n&&(S=new S(x,c+"enter",L,t,p),S.target=h,S.relatedTarget=T,g=S),T=g,s&&L)a:{for(S=u1,x=s,c=L,h=0,g=x;g;g=S(g))h++;g=0;for(var C=c;C;C=S(C))g++;for(;0<h-g;)x=S(x),h--;for(;0<g-h;)c=S(c),g--;for(;h--;){if(x===c||c!==null&&x===c.alternate){S=x;break a}x=S(x),c=S(c)}S=null}else S=null;s!==null&&lc(m,r,s,S,!1),L!==null&&T!==null&&lc(m,T,L,S,!0)}}e:{if(r=n?xu(n):window,s=r.nodeName&&r.nodeName.toLowerCase(),s==="select"||s==="input"&&r.type==="file")var w=xs;else if(ms(r))if(Wc)w=gg;else{w=xg;var M=mg}else s=r.nodeName,!s||s.toLowerCase()!=="input"||r.type!=="checkbox"&&r.type!=="radio"?n&&pi(n.elementType)&&(w=xs):w=hg;if(w&&(w=w(e,n))){Jc(m,w,t,p);break e}M&&M(e,r,n),e==="focusout"&&n&&r.type==="number"&&n.memoizedProps.value!=null&&vn(r,"number",r.value)}switch(M=n?xu(n):window,e){case"focusin":(ms(M)||M.contentEditable==="true")&&(yl=M,kn=n,Su=null);break;case"focusout":Su=kn=yl=null;break;case"mousedown":Mn=!0;break;case"contextmenu":case"mouseup":case"dragend":Mn=!1,ys(m,t,p);break;case"selectionchange":if(yg)break;case"keydown":case"keyup":ys(m,t,p)}var k;if(gi)e:{switch(e){case"compositionstart":var A="onCompositionStart";break e;case"compositionend":A="onCompositionEnd";break e;case"compositionupdate":A="onCompositionUpdate";break e}A=void 0}else Ll?Zc(e,t)&&(A="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(A="onCompositionStart");A&&(Yc&&t.locale!=="ko"&&(Ll||A!=="onCompositionStart"?A==="onCompositionEnd"&&Ll&&(k=jc()):(pt=p,xi="value"in pt?pt.value:pt.textContent,Ll=!0)),M=Ef(n,A),0<M.length&&(A=new rs(A,e,null,t,p),m.push({event:A,listeners:M}),k?A.data=k:(k=Kc(t),k!==null&&(A.data=k)))),(k=ig?rg(e,t):sg(e,t))&&(A=Ef(n,"onBeforeInput"),0<A.length&&(M=new rs("onBeforeInput","beforeinput",null,t,p),m.push({event:M,listeners:A}),M.data=k)),t1(m,e,n,t,p)}Qm(m,a)})}function Fu(e,a,t){return{instance:e,listener:a,currentTarget:t}}function Ef(e,a){for(var t=a+"Capture",l=[];e!==null;){var u=e,o=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||o===null||(u=zu(e,t),u!=null&&l.unshift(Fu(e,u,o)),u=zu(e,a),u!=null&&l.push(Fu(e,u,o))),e.tag===3)return l;e=e.return}return[]}function u1(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function lc(e,a,t,l,u){for(var o=a._reactName,f=[];t!==null&&t!==l;){var d=t,i=d.alternate,n=d.stateNode;if(d=d.tag,i!==null&&i===l)break;d!==5&&d!==26&&d!==27||n===null||(i=n,u?(n=zu(t,o),n!=null&&f.unshift(Fu(t,n,i))):u||(n=zu(t,o),n!=null&&f.push(Fu(t,n,i)))),t=t.return}f.length!==0&&e.push({event:a,listeners:f})}var o1=/\r\n?/g,f1=/\u0000|\uFFFD/g;function uc(e){return(typeof e=="string"?e:""+e).replace(o1,`
`).replace(f1,"")}function Ym(e,a){return a=uc(a),uc(e)===a}function K(e,a,t,l,u,o){switch(t){case"children":typeof l=="string"?a==="body"||a==="textarea"&&l===""||Ol(e,l):(typeof l=="number"||typeof l=="bigint")&&a!=="body"&&Ol(e,""+l);break;case"className":No(e,"class",l);break;case"tabIndex":No(e,"tabindex",l);break;case"dir":case"role":case"viewBox":case"width":case"height":No(e,t,l);break;case"style":Pc(e,l,o);break;case"data":if(a!=="object"){No(e,"data",l);break}case"src":case"href":if(l===""&&(a!=="a"||t!=="href")){e.removeAttribute(t);break}if(l==null||typeof l=="function"||typeof l=="symbol"||typeof l=="boolean"){e.removeAttribute(t);break}l=ef(""+l),e.setAttribute(t,l);break;case"action":case"formAction":if(typeof l=="function"){e.setAttribute(t,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof o=="function"&&(t==="formAction"?(a!=="input"&&K(e,a,"name",u.name,u,null),K(e,a,"formEncType",u.formEncType,u,null),K(e,a,"formMethod",u.formMethod,u,null),K(e,a,"formTarget",u.formTarget,u,null)):(K(e,a,"encType",u.encType,u,null),K(e,a,"method",u.method,u,null),K(e,a,"target",u.target,u,null)));if(l==null||typeof l=="symbol"||typeof l=="boolean"){e.removeAttribute(t);break}l=ef(""+l),e.setAttribute(t,l);break;case"onClick":l!=null&&(e.onclick=Xa);break;case"onScroll":l!=null&&G("scroll",e);break;case"onScrollEnd":l!=null&&G("scrollend",e);break;case"dangerouslySetInnerHTML":if(l!=null){if(typeof l!="object"||!("__html"in l))throw Error(b(61));if(t=l.__html,t!=null){if(u.children!=null)throw Error(b(60));e.innerHTML=t}}break;case"multiple":e.multiple=l&&typeof l!="function"&&typeof l!="symbol";break;case"muted":e.muted=l&&typeof l!="function"&&typeof l!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(l==null||typeof l=="function"||typeof l=="boolean"||typeof l=="symbol"){e.removeAttribute("xlink:href");break}t=ef(""+l),e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",t);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":l!=null&&typeof l!="function"&&typeof l!="symbol"?e.setAttribute(t,""+l):e.removeAttribute(t);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":l&&typeof l!="function"&&typeof l!="symbol"?e.setAttribute(t,""):e.removeAttribute(t);break;case"capture":case"download":l===!0?e.setAttribute(t,""):l!==!1&&l!=null&&typeof l!="function"&&typeof l!="symbol"?e.setAttribute(t,l):e.removeAttribute(t);break;case"cols":case"rows":case"size":case"span":l!=null&&typeof l!="function"&&typeof l!="symbol"&&!isNaN(l)&&1<=l?e.setAttribute(t,l):e.removeAttribute(t);break;case"rowSpan":case"start":l==null||typeof l=="function"||typeof l=="symbol"||isNaN(l)?e.removeAttribute(t):e.setAttribute(t,l);break;case"popover":G("beforetoggle",e),G("toggle",e),$o(e,"popover",l);break;case"xlinkActuate":Ua(e,"http://www.w3.org/1999/xlink","xlink:actuate",l);break;case"xlinkArcrole":Ua(e,"http://www.w3.org/1999/xlink","xlink:arcrole",l);break;case"xlinkRole":Ua(e,"http://www.w3.org/1999/xlink","xlink:role",l);break;case"xlinkShow":Ua(e,"http://www.w3.org/1999/xlink","xlink:show",l);break;case"xlinkTitle":Ua(e,"http://www.w3.org/1999/xlink","xlink:title",l);break;case"xlinkType":Ua(e,"http://www.w3.org/1999/xlink","xlink:type",l);break;case"xmlBase":Ua(e,"http://www.w3.org/XML/1998/namespace","xml:base",l);break;case"xmlLang":Ua(e,"http://www.w3.org/XML/1998/namespace","xml:lang",l);break;case"xmlSpace":Ua(e,"http://www.w3.org/XML/1998/namespace","xml:space",l);break;case"is":$o(e,"is",l);break;case"innerText":case"textContent":break;default:(!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(t=Uh.get(t)||t,$o(e,t,l))}}function Jn(e,a,t,l,u,o){switch(t){case"style":Pc(e,l,o);break;case"dangerouslySetInnerHTML":if(l!=null){if(typeof l!="object"||!("__html"in l))throw Error(b(61));if(t=l.__html,t!=null){if(u.children!=null)throw Error(b(60));e.innerHTML=t}}break;case"children":typeof l=="string"?Ol(e,l):(typeof l=="number"||typeof l=="bigint")&&Ol(e,""+l);break;case"onScroll":l!=null&&G("scroll",e);break;case"onScrollEnd":l!=null&&G("scrollend",e);break;case"onClick":l!=null&&(e.onclick=Xa);break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":break;case"innerText":case"textContent":break;default:if(!Nc.hasOwnProperty(t))e:{if(t[0]==="o"&&t[1]==="n"&&(u=t.endsWith("Capture"),a=t.slice(2,u?t.length-7:void 0),o=e[Qe]||null,o=o!=null?o[t]:null,typeof o=="function"&&e.removeEventListener(a,o,u),typeof l=="function")){typeof o!="function"&&o!==null&&(t in e?e[t]=null:e.hasAttribute(t)&&e.removeAttribute(t)),e.addEventListener(a,l,u);break e}t in e?e[t]=l:l===!0?e.setAttribute(t,""):$o(e,t,l)}}}function De(e,a,t){switch(a){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":G("error",e),G("load",e);var l=!1,u=!1,o;for(o in t)if(t.hasOwnProperty(o)){var f=t[o];if(f!=null)switch(o){case"src":l=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(b(137,a));default:K(e,a,o,f,t,null)}}u&&K(e,a,"srcSet",t.srcSet,t,null),l&&K(e,a,"src",t.src,t,null);return;case"input":G("invalid",e);var d=o=f=u=null,i=null,n=null;for(l in t)if(t.hasOwnProperty(l)){var p=t[l];if(p!=null)switch(l){case"name":u=p;break;case"type":f=p;break;case"checked":i=p;break;case"defaultChecked":n=p;break;case"value":o=p;break;case"defaultValue":d=p;break;case"children":case"dangerouslySetInnerHTML":if(p!=null)throw Error(b(137,a));break;default:K(e,a,l,p,t,null)}}_c(e,o,d,i,n,f,u,!1);return;case"select":G("invalid",e),l=f=o=null;for(u in t)if(t.hasOwnProperty(u)&&(d=t[u],d!=null))switch(u){case"value":o=d;break;case"defaultValue":f=d;break;case"multiple":l=d;default:K(e,a,u,d,t,null)}a=o,t=f,e.multiple=!!l,a!=null?Ml(e,!!l,a,!1):t!=null&&Ml(e,!!l,t,!0);return;case"textarea":G("invalid",e),o=u=l=null;for(f in t)if(t.hasOwnProperty(f)&&(d=t[f],d!=null))switch(f){case"value":l=d;break;case"defaultValue":u=d;break;case"children":o=d;break;case"dangerouslySetInnerHTML":if(d!=null)throw Error(b(91));break;default:K(e,a,f,d,t,null)}Xc(e,l,u,o);return;case"option":for(i in t)t.hasOwnProperty(i)&&(l=t[i],l!=null)&&(i==="selected"?e.selected=l&&typeof l!="function"&&typeof l!="symbol":K(e,a,i,l,t,null));return;case"dialog":G("beforetoggle",e),G("toggle",e),G("cancel",e),G("close",e);break;case"iframe":case"object":G("load",e);break;case"video":case"audio":for(l=0;l<Gu.length;l++)G(Gu[l],e);break;case"image":G("error",e),G("load",e);break;case"details":G("toggle",e);break;case"embed":case"source":case"link":G("error",e),G("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(n in t)if(t.hasOwnProperty(n)&&(l=t[n],l!=null))switch(n){case"children":case"dangerouslySetInnerHTML":throw Error(b(137,a));default:K(e,a,n,l,t,null)}return;default:if(pi(a)){for(p in t)t.hasOwnProperty(p)&&(l=t[p],l!==void 0&&Jn(e,a,p,l,t,void 0));return}}for(d in t)t.hasOwnProperty(d)&&(l=t[d],l!=null&&K(e,a,d,l,t,null))}function d1(e,a,t,l){switch(a){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,o=null,f=null,d=null,i=null,n=null,p=null;for(s in t){var m=t[s];if(t.hasOwnProperty(s)&&m!=null)switch(s){case"checked":break;case"value":break;case"defaultValue":i=m;default:l.hasOwnProperty(s)||K(e,a,s,null,l,m)}}for(var r in l){var s=l[r];if(m=t[r],l.hasOwnProperty(r)&&(s!=null||m!=null))switch(r){case"type":o=s;break;case"name":u=s;break;case"checked":n=s;break;case"defaultChecked":p=s;break;case"value":f=s;break;case"defaultValue":d=s;break;case"children":case"dangerouslySetInnerHTML":if(s!=null)throw Error(b(137,a));break;default:s!==m&&K(e,a,r,s,l,m)}}bn(e,f,d,i,n,p,o,u);return;case"select":s=f=d=r=null;for(o in t)if(i=t[o],t.hasOwnProperty(o)&&i!=null)switch(o){case"value":break;case"multiple":s=i;default:l.hasOwnProperty(o)||K(e,a,o,null,l,i)}for(u in l)if(o=l[u],i=t[u],l.hasOwnProperty(u)&&(o!=null||i!=null))switch(u){case"value":r=o;break;case"defaultValue":d=o;break;case"multiple":f=o;default:o!==i&&K(e,a,u,o,l,i)}a=d,t=f,l=s,r!=null?Ml(e,!!t,r,!1):!!l!=!!t&&(a!=null?Ml(e,!!t,a,!0):Ml(e,!!t,t?[]:"",!1));return;case"textarea":s=r=null;for(d in t)if(u=t[d],t.hasOwnProperty(d)&&u!=null&&!l.hasOwnProperty(d))switch(d){case"value":break;case"children":break;default:K(e,a,d,null,l,u)}for(f in l)if(u=l[f],o=t[f],l.hasOwnProperty(f)&&(u!=null||o!=null))switch(f){case"value":r=u;break;case"defaultValue":s=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(b(91));break;default:u!==o&&K(e,a,f,u,l,o)}Vc(e,r,s);return;case"option":for(var L in t)r=t[L],t.hasOwnProperty(L)&&r!=null&&!l.hasOwnProperty(L)&&(L==="selected"?e.selected=!1:K(e,a,L,null,l,r));for(i in l)r=l[i],s=t[i],l.hasOwnProperty(i)&&r!==s&&(r!=null||s!=null)&&(i==="selected"?e.selected=r&&typeof r!="function"&&typeof r!="symbol":K(e,a,i,r,l,s));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var S in t)r=t[S],t.hasOwnProperty(S)&&r!=null&&!l.hasOwnProperty(S)&&K(e,a,S,null,l,r);for(n in l)if(r=l[n],s=t[n],l.hasOwnProperty(n)&&r!==s&&(r!=null||s!=null))switch(n){case"children":case"dangerouslySetInnerHTML":if(r!=null)throw Error(b(137,a));break;default:K(e,a,n,r,l,s)}return;default:if(pi(a)){for(var T in t)r=t[T],t.hasOwnProperty(T)&&r!==void 0&&!l.hasOwnProperty(T)&&Jn(e,a,T,void 0,l,r);for(p in l)r=l[p],s=t[p],!l.hasOwnProperty(p)||r===s||r===void 0&&s===void 0||Jn(e,a,p,r,l,s);return}}for(var x in t)r=t[x],t.hasOwnProperty(x)&&r!=null&&!l.hasOwnProperty(x)&&K(e,a,x,null,l,r);for(m in l)r=l[m],s=t[m],!l.hasOwnProperty(m)||r===s||r==null&&s==null||K(e,a,m,r,l,s)}function oc(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function n1(){if(typeof performance.getEntriesByType=="function"){for(var e=0,a=0,t=performance.getEntriesByType("resource"),l=0;l<t.length;l++){var u=t[l],o=u.transferSize,f=u.initiatorType,d=u.duration;if(o&&d&&oc(f)){for(f=0,d=u.responseEnd,l+=1;l<t.length;l++){var i=t[l],n=i.startTime;if(n>d)break;var p=i.transferSize,m=i.initiatorType;p&&oc(m)&&(i=i.responseEnd,f+=p*(i<d?1:(d-n)/(i-n)))}if(--l,a+=8*(o+f)/(u.duration/1e3),e++,10<e)break}}if(0<e)return a/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e=="number")?e:5}var Wn=null,$n=null;function Hf(e){return e.nodeType===9?e:e.ownerDocument}function fc(e){switch(e){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function Zm(e,a){if(e===0)switch(a){case"svg":return 1;case"math":return 2;default:return 0}return e===1&&a==="foreignObject"?0:e}function ei(e,a){return e==="textarea"||e==="noscript"||typeof a.children=="string"||typeof a.children=="number"||typeof a.children=="bigint"||typeof a.dangerouslySetInnerHTML=="object"&&a.dangerouslySetInnerHTML!==null&&a.dangerouslySetInnerHTML.__html!=null}var rn=null;function i1(){var e=window.event;return e&&e.type==="popstate"?e===rn?!1:(rn=e,!0):(rn=null,!1)}var Km=typeof setTimeout=="function"?setTimeout:void 0,r1=typeof clearTimeout=="function"?clearTimeout:void 0,dc=typeof Promise=="function"?Promise:void 0,s1=typeof queueMicrotask=="function"?queueMicrotask:typeof dc<"u"?function(e){return dc.resolve(null).then(e).catch(c1)}:Km;function c1(e){setTimeout(function(){throw e})}function Bt(e){return e==="head"}function nc(e,a){var t=a,l=0;do{var u=t.nextSibling;if(e.removeChild(t),u&&u.nodeType===8)if(t=u.data,t==="/$"||t==="/&"){if(l===0){e.removeChild(u),Vl(a);return}l--}else if(t==="$"||t==="$?"||t==="$~"||t==="$!"||t==="&")l++;else if(t==="html")Tu(e.ownerDocument.documentElement);else if(t==="head"){t=e.ownerDocument.head,Tu(t);for(var o=t.firstChild;o;){var f=o.nextSibling,d=o.nodeName;o[Zu]||d==="SCRIPT"||d==="STYLE"||d==="LINK"&&o.rel.toLowerCase()==="stylesheet"||t.removeChild(o),o=f}}else t==="body"&&Tu(e.ownerDocument.body);t=u}while(t);Vl(a)}function ic(e,a){var t=e;e=0;do{var l=t.nextSibling;if(t.nodeType===1?a?(t._stashedDisplay=t.style.display,t.style.display="none"):(t.style.display=t._stashedDisplay||"",t.getAttribute("style")===""&&t.removeAttribute("style")):t.nodeType===3&&(a?(t._stashedText=t.nodeValue,t.nodeValue=""):t.nodeValue=t._stashedText||""),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(e===0)break;e--}else t!=="$"&&t!=="$?"&&t!=="$~"&&t!=="$!"||e++;t=l}while(t)}function ai(e){var a=e.firstChild;for(a&&a.nodeType===10&&(a=a.nextSibling);a;){var t=a;switch(a=a.nextSibling,t.nodeName){case"HTML":case"HEAD":case"BODY":ai(t),ci(t);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(t.rel.toLowerCase()==="stylesheet")continue}e.removeChild(t)}}function p1(e,a,t,l){for(;e.nodeType===1;){var u=t;if(e.nodeName.toLowerCase()!==a.toLowerCase()){if(!l&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(l){if(!e[Zu])switch(a){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(o=e.getAttribute("rel"),o==="stylesheet"&&e.hasAttribute("data-precedence"))break;if(o!==u.rel||e.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||e.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||e.getAttribute("title")!==(u.title==null?null:u.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(o=e.getAttribute("src"),(o!==(u.src==null?null:u.src)||e.getAttribute("type")!==(u.type==null?null:u.type)||e.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&o&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}}else if(a==="input"&&e.type==="hidden"){var o=u.name==null?null:""+u.name;if(u.type==="hidden"&&e.getAttribute("name")===o)return e}else return e;if(e=ma(e.nextSibling),e===null)break}return null}function m1(e,a,t){if(a==="")return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!t||(e=ma(e.nextSibling),e===null))return null;return e}function Jm(e,a){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!a||(e=ma(e.nextSibling),e===null))return null;return e}function ti(e){return e.data==="$?"||e.data==="$~"}function li(e){return e.data==="$!"||e.data==="$?"&&e.ownerDocument.readyState!=="loading"}function x1(e,a){var t=e.ownerDocument;if(e.data==="$~")e._reactRetry=a;else if(e.data!=="$?"||t.readyState!=="loading")a();else{var l=function(){a(),t.removeEventListener("DOMContentLoaded",l)};t.addEventListener("DOMContentLoaded",l),e._reactRetry=l}}function ma(e){for(;e!=null;e=e.nextSibling){var a=e.nodeType;if(a===1||a===3)break;if(a===8){if(a=e.data,a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"||a==="F!"||a==="F")break;if(a==="/$"||a==="/&")return null}}return e}var ui=null;function rc(e){e=e.nextSibling;for(var a=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"||t==="/&"){if(a===0)return ma(e.nextSibling);a--}else t!=="$"&&t!=="$!"&&t!=="$?"&&t!=="$~"&&t!=="&"||a++}e=e.nextSibling}return null}function sc(e){e=e.previousSibling;for(var a=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"||t==="$~"||t==="&"){if(a===0)return e;a--}else t!=="/$"&&t!=="/&"||a++}e=e.previousSibling}return null}function Wm(e,a,t){switch(a=Hf(t),e){case"html":if(e=a.documentElement,!e)throw Error(b(452));return e;case"head":if(e=a.head,!e)throw Error(b(453));return e;case"body":if(e=a.body,!e)throw Error(b(454));return e;default:throw Error(b(451))}}function Tu(e){for(var a=e.attributes;a.length;)e.removeAttributeNode(a[0]);ci(e)}var xa=new Map,cc=new Set;function Nf(e){return typeof e.getRootNode=="function"?e.getRootNode():e.nodeType===9?e:e.ownerDocument}var et=P.d;P.d={f:h1,r:g1,D:L1,C:y1,L:S1,m:C1,X:v1,S:b1,M:I1};function h1(){var e=et.f(),a=td();return e||a}function g1(e){var a=Pl(e);a!==null&&a.tag===5&&a.type==="form"?Pp(a):et.r(e)}var Zl=typeof document>"u"?null:document;function $m(e,a,t){var l=Zl;if(l&&typeof a=="string"&&a){var u=ra(a);u='link[rel="'+e+'"][href="'+u+'"]',typeof t=="string"&&(u+='[crossorigin="'+t+'"]'),cc.has(u)||(cc.add(u),e={rel:e,crossOrigin:t,href:a},l.querySelector(u)===null&&(a=l.createElement("link"),De(a,"link",e),ve(a),l.head.appendChild(a)))}}function L1(e){et.D(e),$m("dns-prefetch",e,null)}function y1(e,a){et.C(e,a),$m("preconnect",e,a)}function S1(e,a,t){et.L(e,a,t);var l=Zl;if(l&&e&&a){var u='link[rel="preload"][as="'+ra(a)+'"]';a==="image"&&t&&t.imageSrcSet?(u+='[imagesrcset="'+ra(t.imageSrcSet)+'"]',typeof t.imageSizes=="string"&&(u+='[imagesizes="'+ra(t.imageSizes)+'"]')):u+='[href="'+ra(e)+'"]';var o=u;switch(a){case"style":o=_l(e);break;case"script":o=Kl(e)}xa.has(o)||(e=le({rel:"preload",href:a==="image"&&t&&t.imageSrcSet?void 0:e,as:a},t),xa.set(o,e),l.querySelector(u)!==null||a==="style"&&l.querySelector(ao(o))||a==="script"&&l.querySelector(to(o))||(a=l.createElement("link"),De(a,"link",e),ve(a),l.head.appendChild(a)))}}function C1(e,a){et.m(e,a);var t=Zl;if(t&&e){var l=a&&typeof a.as=="string"?a.as:"script",u='link[rel="modulepreload"][as="'+ra(l)+'"][href="'+ra(e)+'"]',o=u;switch(l){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":o=Kl(e)}if(!xa.has(o)&&(e=le({rel:"modulepreload",href:e},a),xa.set(o,e),t.querySelector(u)===null)){switch(l){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(t.querySelector(to(o)))return}l=t.createElement("link"),De(l,"link",e),ve(l),t.head.appendChild(l)}}}function b1(e,a,t){et.S(e,a,t);var l=Zl;if(l&&e){var u=kl(l).hoistableStyles,o=_l(e);a=a||"default";var f=u.get(o);if(!f){var d={loading:0,preload:null};if(f=l.querySelector(ao(o)))d.loading=5;else{e=le({rel:"stylesheet",href:e,"data-precedence":a},t),(t=xa.get(o))&&Ji(e,t);var i=f=l.createElement("link");ve(i),De(i,"link",e),i._p=new Promise(function(n,p){i.onload=n,i.onerror=p}),i.addEventListener("load",function(){d.loading|=1}),i.addEventListener("error",function(){d.loading|=2}),d.loading|=4,sf(f,a,l)}f={type:"stylesheet",instance:f,count:1,state:d},u.set(o,f)}}}function v1(e,a){et.X(e,a);var t=Zl;if(t&&e){var l=kl(t).hoistableScripts,u=Kl(e),o=l.get(u);o||(o=t.querySelector(to(u)),o||(e=le({src:e,async:!0},a),(a=xa.get(u))&&Wi(e,a),o=t.createElement("script"),ve(o),De(o,"link",e),t.head.appendChild(o)),o={type:"script",instance:o,count:1,state:null},l.set(u,o))}}function I1(e,a){et.M(e,a);var t=Zl;if(t&&e){var l=kl(t).hoistableScripts,u=Kl(e),o=l.get(u);o||(o=t.querySelector(to(u)),o||(e=le({src:e,async:!0,type:"module"},a),(a=xa.get(u))&&Wi(e,a),o=t.createElement("script"),ve(o),De(o,"link",e),t.head.appendChild(o)),o={type:"script",instance:o,count:1,state:null},l.set(u,o))}}function pc(e,a,t,l){var u=(u=gt.current)?Nf(u):null;if(!u)throw Error(b(446));switch(e){case"meta":case"title":return null;case"style":return typeof t.precedence=="string"&&typeof t.href=="string"?(a=_l(t.href),t=kl(u).hoistableStyles,l=t.get(a),l||(l={type:"style",instance:null,count:0,state:null},t.set(a,l)),l):{type:"void",instance:null,count:0,state:null};case"link":if(t.rel==="stylesheet"&&typeof t.href=="string"&&typeof t.precedence=="string"){e=_l(t.href);var o=kl(u).hoistableStyles,f=o.get(e);if(f||(u=u.ownerDocument||u,f={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},o.set(e,f),(o=u.querySelector(ao(e)))&&!o._p&&(f.instance=o,f.state.loading=5),xa.has(e)||(t={rel:"preload",as:"style",href:t.href,crossOrigin:t.crossOrigin,integrity:t.integrity,media:t.media,hrefLang:t.hrefLang,referrerPolicy:t.referrerPolicy},xa.set(e,t),o||A1(u,e,t,f.state))),a&&l===null)throw Error(b(528,""));return f}if(a&&l!==null)throw Error(b(529,""));return null;case"script":return a=t.async,t=t.src,typeof t=="string"&&a&&typeof a!="function"&&typeof a!="symbol"?(a=Kl(t),t=kl(u).hoistableScripts,l=t.get(a),l||(l={type:"script",instance:null,count:0,state:null},t.set(a,l)),l):{type:"void",instance:null,count:0,state:null};default:throw Error(b(444,e))}}function _l(e){return'href="'+ra(e)+'"'}function ao(e){return'link[rel="stylesheet"]['+e+"]"}function ex(e){return le({},e,{"data-precedence":e.precedence,precedence:null})}function A1(e,a,t,l){e.querySelector('link[rel="preload"][as="style"]['+a+"]")?l.loading=1:(a=e.createElement("link"),l.preload=a,a.addEventListener("load",function(){return l.loading|=1}),a.addEventListener("error",function(){return l.loading|=2}),De(a,"link",t),ve(a),e.head.appendChild(a))}function Kl(e){return'[src="'+ra(e)+'"]'}function to(e){return"script[async]"+e}function mc(e,a,t){if(a.count++,a.instance===null)switch(a.type){case"style":var l=e.querySelector('style[data-href~="'+ra(t.href)+'"]');if(l)return a.instance=l,ve(l),l;var u=le({},t,{"data-href":t.href,"data-precedence":t.precedence,href:null,precedence:null});return l=(e.ownerDocument||e).createElement("style"),ve(l),De(l,"style",u),sf(l,t.precedence,e),a.instance=l;case"stylesheet":u=_l(t.href);var o=e.querySelector(ao(u));if(o)return a.state.loading|=4,a.instance=o,ve(o),o;l=ex(t),(u=xa.get(u))&&Ji(l,u),o=(e.ownerDocument||e).createElement("link"),ve(o);var f=o;return f._p=new Promise(function(d,i){f.onload=d,f.onerror=i}),De(o,"link",l),a.state.loading|=4,sf(o,t.precedence,e),a.instance=o;case"script":return o=Kl(t.src),(u=e.querySelector(to(o)))?(a.instance=u,ve(u),u):(l=t,(u=xa.get(o))&&(l=le({},t),Wi(l,u)),e=e.ownerDocument||e,u=e.createElement("script"),ve(u),De(u,"link",l),e.head.appendChild(u),a.instance=u);case"void":return null;default:throw Error(b(443,a.type))}else a.type==="stylesheet"&&(a.state.loading&4)===0&&(l=a.instance,a.state.loading|=4,sf(l,t.precedence,e));return a.instance}function sf(e,a,t){for(var l=t.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=l.length?l[l.length-1]:null,o=u,f=0;f<l.length;f++){var d=l[f];if(d.dataset.precedence===a)o=d;else if(o!==u)break}o?o.parentNode.insertBefore(e,o.nextSibling):(a=t.nodeType===9?t.head:t,a.insertBefore(e,a.firstChild))}function Ji(e,a){e.crossOrigin==null&&(e.crossOrigin=a.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=a.referrerPolicy),e.title==null&&(e.title=a.title)}function Wi(e,a){e.crossOrigin==null&&(e.crossOrigin=a.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=a.referrerPolicy),e.integrity==null&&(e.integrity=a.integrity)}var cf=null;function xc(e,a,t){if(cf===null){var l=new Map,u=cf=new Map;u.set(t,l)}else u=cf,l=u.get(t),l||(l=new Map,u.set(t,l));if(l.has(e))return l;for(l.set(e,null),t=t.getElementsByTagName(e),u=0;u<t.length;u++){var o=t[u];if(!(o[Zu]||o[ke]||e==="link"&&o.getAttribute("rel")==="stylesheet")&&o.namespaceURI!=="http://www.w3.org/2000/svg"){var f=o.getAttribute(a)||"";f=e+f;var d=l.get(f);d?d.push(o):l.set(f,[o])}}return l}function hc(e,a,t){e=e.ownerDocument||e,e.head.insertBefore(t,a==="title"?e.querySelector("head > title"):null)}function k1(e,a,t){if(t===1||a.itemProp!=null)return!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof a.precedence!="string"||typeof a.href!="string"||a.href==="")break;return!0;case"link":if(typeof a.rel!="string"||typeof a.href!="string"||a.href===""||a.onLoad||a.onError)break;return a.rel==="stylesheet"?(e=a.disabled,typeof a.precedence=="string"&&e==null):!0;case"script":if(a.async&&typeof a.async!="function"&&typeof a.async!="symbol"&&!a.onLoad&&!a.onError&&a.src&&typeof a.src=="string")return!0}return!1}function ax(e){return!(e.type==="stylesheet"&&(e.state.loading&3)===0)}function M1(e,a,t,l){if(t.type==="stylesheet"&&(typeof l.media!="string"||matchMedia(l.media).matches!==!1)&&(t.state.loading&4)===0){if(t.instance===null){var u=_l(l.href),o=a.querySelector(ao(u));if(o){a=o._p,a!==null&&typeof a=="object"&&typeof a.then=="function"&&(e.count++,e=Gf.bind(e),a.then(e,e)),t.state.loading|=4,t.instance=o,ve(o);return}o=a.ownerDocument||a,l=ex(l),(u=xa.get(u))&&Ji(l,u),o=o.createElement("link"),ve(o);var f=o;f._p=new Promise(function(d,i){f.onload=d,f.onerror=i}),De(o,"link",l),t.instance=o}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(t,a),(a=t.state.preload)&&(t.state.loading&3)===0&&(e.count++,t=Gf.bind(e),a.addEventListener("load",t),a.addEventListener("error",t))}}var sn=0;function w1(e,a){return e.stylesheets&&e.count===0&&pf(e,e.stylesheets),0<e.count||0<e.imgCount?function(t){var l=setTimeout(function(){if(e.stylesheets&&pf(e,e.stylesheets),e.unsuspend){var o=e.unsuspend;e.unsuspend=null,o()}},6e4+a);0<e.imgBytes&&sn===0&&(sn=62500*n1());var u=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&pf(e,e.stylesheets),e.unsuspend)){var o=e.unsuspend;e.unsuspend=null,o()}},(e.imgBytes>sn?50:800)+a);return e.unsuspend=t,function(){e.unsuspend=null,clearTimeout(l),clearTimeout(u)}}:null}function Gf(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)pf(this,this.stylesheets);else if(this.unsuspend){var e=this.unsuspend;this.unsuspend=null,e()}}}var Ff=null;function pf(e,a){e.stylesheets=null,e.unsuspend!==null&&(e.count++,Ff=new Map,a.forEach(D1,e),Ff=null,Gf.call(e))}function D1(e,a){if(!(a.state.loading&4)){var t=Ff.get(e);if(t)var l=t.get(null);else{t=new Map,Ff.set(e,t);for(var u=e.querySelectorAll("link[data-precedence],style[data-precedence]"),o=0;o<u.length;o++){var f=u[o];(f.nodeName==="LINK"||f.getAttribute("media")!=="not all")&&(t.set(f.dataset.precedence,f),l=f)}l&&t.set(null,l)}u=a.instance,f=u.getAttribute("data-precedence"),o=t.get(f)||l,o===l&&t.set(null,u),t.set(f,u),this.count++,l=Gf.bind(this),u.addEventListener("load",l),u.addEventListener("error",l),o?o.parentNode.insertBefore(u,o.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(u,e.firstChild)),a.state.loading|=4}}var _u={$$typeof:Va,Provider:null,Consumer:null,_currentValue:_t,_currentValue2:_t,_threadCount:0};function T1(e,a,t,l,u,o,f,d,i){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=Ud(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Ud(0),this.hiddenUpdates=Ud(null),this.identifierPrefix=l,this.onUncaughtError=u,this.onCaughtError=o,this.onRecoverableError=f,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=i,this.incompleteTransitions=new Map}function tx(e,a,t,l,u,o,f,d,i,n,p,m){return e=new T1(e,a,t,f,i,n,p,m,d),a=1,o===!0&&(a|=24),o=Ke(3,null,null,a),e.current=o,o.stateNode=e,a=Ii(),a.refCount++,e.pooledCache=a,a.refCount++,o.memoizedState={element:l,isDehydrated:t,cache:a},Mi(o),e}function lx(e){return e?(e=bl,e):bl}function ux(e,a,t,l,u,o){u=lx(u),l.context===null?l.context=u:l.pendingContext=u,l=yt(a),l.payload={element:t},o=o===void 0?null:o,o!==null&&(l.callback=o),t=St(e,l,a),t!==null&&(Pe(t,e,a),bu(t,e,a))}function gc(e,a){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<a?t:a}}function $i(e,a){gc(e,a),(e=e.alternate)&&gc(e,a)}function ox(e){if(e.tag===13||e.tag===31){var a=al(e,67108864);a!==null&&Pe(a,e,67108864),$i(e,67108864)}}function Lc(e){if(e.tag===13||e.tag===31){var a=aa();a=ri(a);var t=al(e,a);t!==null&&Pe(t,e,a),$i(e,a)}}var _f=!0;function B1(e,a,t,l){var u=O.T;O.T=null;var o=P.p;try{P.p=2,er(e,a,t,l)}finally{P.p=o,O.T=u}}function z1(e,a,t,l){var u=O.T;O.T=null;var o=P.p;try{P.p=8,er(e,a,t,l)}finally{P.p=o,O.T=u}}function er(e,a,t,l){if(_f){var u=oi(l);if(u===null)nn(e,a,l,Vf,t),yc(e,l);else if(q1(u,e,a,t,l))l.stopPropagation();else if(yc(e,l),a&4&&-1<R1.indexOf(e)){for(;u!==null;){var o=Pl(u);if(o!==null)switch(o.tag){case 3:if(o=o.stateNode,o.current.memoizedState.isDehydrated){var f=Nt(o.pendingLanes);if(f!==0){var d=o;for(d.pendingLanes|=2,d.entangledLanes|=2;f;){var i=1<<31-ea(f);d.entanglements[1]|=i,f&=~i}Ra(o),(X&6)===0&&(zf=We()+500,eo(0,!1))}}break;case 31:case 13:d=al(o,2),d!==null&&Pe(d,o,2),td(),$i(o,2)}if(o=oi(l),o===null&&nn(e,a,l,Vf,t),o===u)break;u=o}u!==null&&l.stopPropagation()}else nn(e,a,l,null,t)}}function oi(e){return e=mi(e),ar(e)}var Vf=null;function ar(e){if(Vf=null,e=hl(e),e!==null){var a=Pu(e);if(a===null)e=null;else{var t=a.tag;if(t===13){if(e=Ac(a),e!==null)return e;e=null}else if(t===31){if(e=kc(a),e!==null)return e;e=null}else if(t===3){if(a.stateNode.current.memoizedState.isDehydrated)return a.tag===3?a.stateNode.containerInfo:null;e=null}else a!==e&&(e=null)}}return Vf=e,null}function fx(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(Sh()){case Tc:return 2;case Bc:return 8;case Lf:case Ch:return 32;case zc:return 268435456;default:return 32}default:return 32}}var fi=!1,vt=null,It=null,At=null,Vu=new Map,Xu=new Map,st=[],R1="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function yc(e,a){switch(e){case"focusin":case"focusout":vt=null;break;case"dragenter":case"dragleave":It=null;break;case"mouseover":case"mouseout":At=null;break;case"pointerover":case"pointerout":Vu.delete(a.pointerId);break;case"gotpointercapture":case"lostpointercapture":Xu.delete(a.pointerId)}}function su(e,a,t,l,u,o){return e===null||e.nativeEvent!==o?(e={blockedOn:a,domEventName:t,eventSystemFlags:l,nativeEvent:o,targetContainers:[u]},a!==null&&(a=Pl(a),a!==null&&ox(a)),e):(e.eventSystemFlags|=l,a=e.targetContainers,u!==null&&a.indexOf(u)===-1&&a.push(u),e)}function q1(e,a,t,l,u){switch(a){case"focusin":return vt=su(vt,e,a,t,l,u),!0;case"dragenter":return It=su(It,e,a,t,l,u),!0;case"mouseover":return At=su(At,e,a,t,l,u),!0;case"pointerover":var o=u.pointerId;return Vu.set(o,su(Vu.get(o)||null,e,a,t,l,u)),!0;case"gotpointercapture":return o=u.pointerId,Xu.set(o,su(Xu.get(o)||null,e,a,t,l,u)),!0}return!1}function dx(e){var a=hl(e.target);if(a!==null){var t=Pu(a);if(t!==null){if(a=t.tag,a===13){if(a=Ac(t),a!==null){e.blockedOn=a,ts(e.priority,function(){Lc(t)});return}}else if(a===31){if(a=kc(t),a!==null){e.blockedOn=a,ts(e.priority,function(){Lc(t)});return}}else if(a===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function mf(e){if(e.blockedOn!==null)return!1;for(var a=e.targetContainers;0<a.length;){var t=oi(e.nativeEvent);if(t===null){t=e.nativeEvent;var l=new t.constructor(t.type,t);In=l,t.target.dispatchEvent(l),In=null}else return a=Pl(t),a!==null&&ox(a),e.blockedOn=t,!1;a.shift()}return!0}function Sc(e,a,t){mf(e)&&t.delete(a)}function O1(){fi=!1,vt!==null&&mf(vt)&&(vt=null),It!==null&&mf(It)&&(It=null),At!==null&&mf(At)&&(At=null),Vu.forEach(Sc),Xu.forEach(Sc)}function Jo(e,a){e.blockedOn===a&&(e.blockedOn=null,fi||(fi=!0,ye.unstable_scheduleCallback(ye.unstable_NormalPriority,O1)))}var Wo=null;function Cc(e){Wo!==e&&(Wo=e,ye.unstable_scheduleCallback(ye.unstable_NormalPriority,function(){Wo===e&&(Wo=null);for(var a=0;a<e.length;a+=3){var t=e[a],l=e[a+1],u=e[a+2];if(typeof l!="function"){if(ar(l||t)===null)continue;break}var o=Pl(t);o!==null&&(e.splice(a,3),a-=3,Gn(o,{pending:!0,data:u,method:t.method,action:l},l,u))}}))}function Vl(e){function a(i){return Jo(i,e)}vt!==null&&Jo(vt,e),It!==null&&Jo(It,e),At!==null&&Jo(At,e),Vu.forEach(a),Xu.forEach(a);for(var t=0;t<st.length;t++){var l=st[t];l.blockedOn===e&&(l.blockedOn=null)}for(;0<st.length&&(t=st[0],t.blockedOn===null);)dx(t),t.blockedOn===null&&st.shift();if(t=(e.ownerDocument||e).$$reactFormReplay,t!=null)for(l=0;l<t.length;l+=3){var u=t[l],o=t[l+1],f=u[Qe]||null;if(typeof o=="function")f||Cc(t);else if(f){var d=null;if(o&&o.hasAttribute("formAction")){if(u=o,f=o[Qe]||null)d=f.formAction;else if(ar(u)!==null)continue}else d=f.action;typeof d=="function"?t[l+1]=d:(t.splice(l,3),l-=3),Cc(t)}}}function nx(){function e(o){o.canIntercept&&o.info==="react-transition"&&o.intercept({handler:function(){return new Promise(function(f){return u=f})},focusReset:"manual",scroll:"manual"})}function a(){u!==null&&(u(),u=null),l||setTimeout(t,20)}function t(){if(!l&&!navigation.transition){var o=navigation.currentEntry;o&&o.url!=null&&navigation.navigate(o.url,{state:o.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var l=!1,u=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",a),navigation.addEventListener("navigateerror",a),setTimeout(t,100),function(){l=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",a),navigation.removeEventListener("navigateerror",a),u!==null&&(u(),u=null)}}}function tr(e){this._internalRoot=e}od.prototype.render=tr.prototype.render=function(e){var a=this._internalRoot;if(a===null)throw Error(b(409));var t=a.current,l=aa();ux(t,l,e,a,null,null)};od.prototype.unmount=tr.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var a=e.containerInfo;ux(e.current,2,null,e,null,null),td(),a[Xl]=null}};function od(e){this._internalRoot=e}od.prototype.unstable_scheduleHydration=function(e){if(e){var a=Ec();e={blockedOn:null,target:e,priority:a};for(var t=0;t<st.length&&a!==0&&a<st[t].priority;t++);st.splice(t,0,e),t===0&&dx(e)}};var bc=vc.version;if(bc!=="19.2.6")throw Error(b(527,bc,"19.2.6"));P.findDOMNode=function(e){var a=e._reactInternals;if(a===void 0)throw typeof e.render=="function"?Error(b(188)):(e=Object.keys(e).join(","),Error(b(268,e)));return e=ph(a),e=e!==null?Mc(e):null,e=e===null?null:e.stateNode,e};var U1={bundleType:0,version:"19.2.6",rendererPackageName:"react-dom",currentDispatcherRef:O,reconcilerVersion:"19.2.6"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(cu=__REACT_DEVTOOLS_GLOBAL_HOOK__,!cu.isDisabled&&cu.supportsFiber))try{Qu=cu.inject(U1),$e=cu}catch{}var cu;fd.createRoot=function(e,a){if(!Ic(e))throw Error(b(299));var t=!1,l="",u=$p,o=em,f=am;return a!=null&&(a.unstable_strictMode===!0&&(t=!0),a.identifierPrefix!==void 0&&(l=a.identifierPrefix),a.onUncaughtError!==void 0&&(u=a.onUncaughtError),a.onCaughtError!==void 0&&(o=a.onCaughtError),a.onRecoverableError!==void 0&&(f=a.onRecoverableError)),a=tx(e,1,!1,null,null,t,l,null,u,o,f,nx),e[Xl]=a.current,Ki(e),new tr(a)};fd.hydrateRoot=function(e,a,t){if(!Ic(e))throw Error(b(299));var l=!1,u="",o=$p,f=em,d=am,i=null;return t!=null&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onUncaughtError!==void 0&&(o=t.onUncaughtError),t.onCaughtError!==void 0&&(f=t.onCaughtError),t.onRecoverableError!==void 0&&(d=t.onRecoverableError),t.formState!==void 0&&(i=t.formState)),a=tx(e,1,!0,a,t??null,l,u,i,o,f,d,nx),a.context=lx(null),t=a.current,l=aa(),l=ri(l),u=yt(l),u.callback=null,St(t,u,l),t=l,a.current.lanes=t,Yu(a,t),Ra(a),e[Xl]=a.current,Ki(e),new od(a)};fd.version="19.2.6"});var cx=ka((sL,sx)=>{"use strict";function rx(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(rx)}catch(e){console.error(e)}}rx(),sx.exports=ix()});var Sx=ka(rd=>{"use strict";var H1=Symbol.for("react.transitional.element"),N1=Symbol.for("react.fragment");function yx(e,a,t){var l=null;if(t!==void 0&&(l=""+t),a.key!==void 0&&(l=""+a.key),"key"in a){t={};for(var u in a)u!=="key"&&(t[u]=a[u])}else t=a;return a=t.ref,{$$typeof:H1,type:e,key:l,ref:a!==void 0?a:null,props:t}}rd.Fragment=N1;rd.jsx=yx;rd.jsxs=yx});var ua=ka((Z0,Cx)=>{"use strict";Cx.exports=Sx()});var se=ge(lt(),1),Cr=ge(vd(),1),Hx=ge(cx(),1);var nd=ge(lt());var px=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),dd=(...e)=>e.filter((a,t,l)=>!!a&&a.trim()!==""&&l.indexOf(a)===t).join(" ").trim();var lo=ge(lt());var mx={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var xx=(0,lo.forwardRef)(({color:e="currentColor",size:a=24,strokeWidth:t=2,absoluteStrokeWidth:l,className:u="",children:o,iconNode:f,...d},i)=>(0,lo.createElement)("svg",{ref:i,...mx,width:a,height:a,stroke:e,strokeWidth:l?Number(t)*24/Number(a):t,className:dd("lucide",u),...d},[...f.map(([n,p])=>(0,lo.createElement)(n,p)),...Array.isArray(o)?o:[o]]));var z=(e,a)=>{let t=(0,nd.forwardRef)(({className:l,...u},o)=>(0,nd.createElement)(xx,{ref:o,iconNode:a,className:dd(`lucide-${px(e)}`,l),...u}));return t.displayName=`${e}`,t};var uo=z("ArrowDown",[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]);var oo=z("ArrowLeft",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);var fo=z("ArrowRight",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]);var no=z("ArrowUp",[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]);var ha=z("Camera",[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]]);var at=z("Check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);var Jl=z("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);var io=z("Crosshair",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"22",x2:"18",y1:"12",y2:"12",key:"l9bcsi"}],["line",{x1:"6",x2:"2",y1:"12",y2:"12",key:"13hhkx"}],["line",{x1:"12",x2:"12",y1:"6",y2:"2",key:"10w3f3"}],["line",{x1:"12",x2:"12",y1:"22",y2:"18",key:"15g9kq"}]]);var ro=z("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);var so=z("FastForward",[["polygon",{points:"13 19 22 12 13 5 13 19",key:"587y9g"}],["polygon",{points:"2 19 11 12 2 5 2 19",key:"3pweh0"}]]);var co=z("Flag",[["path",{d:"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z",key:"i9b6wo"}],["line",{x1:"4",x2:"4",y1:"22",y2:"15",key:"1cm3nv"}]]);var po=z("Lightbulb",[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",key:"1gvzjb"}],["path",{d:"M9 18h6",key:"x1upvd"}],["path",{d:"M10 22h4",key:"ceow96"}]]);var mo=z("MoveUpLeft",[["path",{d:"M5 11V5H11",key:"3q78g9"}],["path",{d:"M5 5L19 19",key:"5zm2fv"}]]);var xo=z("MoveUpRight",[["path",{d:"M13 5H19V11",key:"1n1gyv"}],["path",{d:"M19 5L5 19",key:"72u4yj"}]]);var ho=z("MoveUp",[["path",{d:"M8 6L12 2L16 6",key:"1yvkyx"}],["path",{d:"M12 2V22",key:"r89rzk"}]]);var tt=z("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);var go=z("PencilLine",[["path",{d:"M12 20h9",key:"t2du7b"}],["path",{d:"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z",key:"1ykcvy"}],["path",{d:"m15 5 3 3",key:"1w25hb"}]]);var ga=z("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);var Lo=z("Rewind",[["polygon",{points:"11 19 2 12 11 5 11 19",key:"14yba5"}],["polygon",{points:"22 19 13 12 22 5 22 19",key:"1pi1cj"}]]);var yo=z("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);var So=z("Ruler",[["path",{d:"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z",key:"icamh8"}],["path",{d:"m14.5 12.5 2-2",key:"inckbg"}],["path",{d:"m11.5 9.5 2-2",key:"fmmyf7"}],["path",{d:"m8.5 6.5 2-2",key:"vc6u1g"}],["path",{d:"m17.5 15.5 2-2",key:"wo5hmg"}]]);var Co=z("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);var bo=z("Shuffle",[["path",{d:"m18 14 4 4-4 4",key:"10pe0f"}],["path",{d:"m18 2 4 4-4 4",key:"pucp1d"}],["path",{d:"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22",key:"1ailkh"}],["path",{d:"M2 6h1.972a4 4 0 0 1 3.6 2.2",key:"km57vx"}],["path",{d:"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45",key:"os18l9"}]]);var vo=z("StepBack",[["line",{x1:"18",x2:"18",y1:"20",y2:"4",key:"cun8e5"}],["polygon",{points:"14,20 4,12 14,4",key:"ypakod"}]]);var Io=z("StepForward",[["line",{x1:"6",x2:"6",y1:"4",y2:"20",key:"fy8qot"}],["polygon",{points:"10,4 20,12 10,20",key:"1mc1pf"}]]);var zt=z("Undo2",[["path",{d:"M9 14 4 9l5-5",key:"102s5s"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",key:"f3b9sd"}]]);var id=[{id:"A02",name:"細胞失蹤案",unit:"A1",genre:"顯微鏡辦案",story:"手上只有一張模糊的委託照。先把目標留在視野內，再把證據拍清楚。",missions:[{id:"A02a",name:"模糊的目擊照",how:"選複式或解剖顯微鏡，裝回鏡頭、選倍率、調亮及對焦，按輪廓補上素描。",check:"換標本時能選適合的視野。複式鏡能判斷影像移動方向及目鏡、物鏡組合的總倍率。",codes:["Da-Ⅳ-1","探究"]},{id:"A02b",name:"嫌疑細胞落跑了",how:"玩家決定何時換鏡。高倍時中央影像放大，邊緣目標離開視野，可退回低倍重拍。",check:"換到另一個角落仍能移回中央再放大，移錯時可退回低倍重找。",codes:["Da-Ⅳ-1"]},{id:"A02c",name:"巨型細胞疑案",how:"兩張照片的放大倍率不同，拖動各自的比例尺，替可疑的「巨型細胞」量身。",check:"調換照片縮放後，依標尺換算的實際長度和大小排序不變。",codes:["尺度"]},{id:"A02d",name:"闖入鏡頭的小客人",how:"切到池水標本，換大視野追拍整隻水蚤，放大觀察其中一個局部。",check:"拍到完整個體就留下一筆水蚤發現，局部放大仍標出它在全身的位置。",codes:["課堂"]}],tease:"轉動鏡頭，把消失在視野裡的細胞找回來！",tag:"顯微觀察",minutes:5,pause:"讓目標停在視野邊角。現在直接換高倍，看得到它嗎？"},{id:"B14",name:"池塘管理員",unit:"B5",genre:"生態經營與倒帶",story:"挑戰模式要讓藻類、水蚤與攝食水蚤的小魚共度 30 個模擬日，手上只有兩次干預。自由模式可以任意試。",missions:[{id:"B14a",name:"看不見的午餐",how:"跟著水蚤巡視，拍下攝食藻類的瞬間，再切換小魚視角，將能量流向留在圖上。",check:"改從捕食者追回去，仍能找出食物來源。拍到水蚤取食就能補進圖鑑。",codes:["Bd-Ⅳ-1","Bd-Ⅳ-3"]},{id:"B14b",name:"三十天不翻塘",how:"水蚤最近驟減。可增減一小群魚、繼續觀察、快轉或暫停。最多兩次調整，三群都要存續到第 30 天。",check:"起點改變時會改變時機。至少一局需出手才救得回來，另有穩定開局，零干預也可成功。",codes:["Gc-Ⅳ-2","Bd-Ⅳ-3"]},{id:"B14c",name:"倒帶救池塘",how:"挑戰中隨時拖回任一天，保留原曲線和當時剩餘次數。固定其他條件及外來事件，只改一個決定。",check:"從同一天比較立即出手和晚點處理，能指出先改變的族群及後續影響。若每局都靠同一招就要重調。",codes:["Gc-Ⅳ-2","探究"]},{id:"B14d",name:"搬來的新鄰居",how:"加入競爭者、互利夥伴、寄生者或共棲者的觀察支線，改變資源或棲地再比較雙方。",check:"換物種會依雙方受益、受損或暫無可見影響修正關係。資料不足可保留空白。",codes:["Gc-Ⅳ-2","課堂"]}],tease:"只有兩次出手機會，守住池塘的生態平衡。",tag:"生態經營",minutes:8,pause:"小魚數量改變後，先暫停一天。水蚤和藻類哪一群先改變？"},{id:"A15",name:"慢動作逃脫室",unit:"A5",genre:"縮時迷宮與行為觀察",story:"只准換幾次燈的位置。幼苗長錯方向時，已長出的莖不會跟著整株轉彎。",missions:[{id:"A15a",name:"窗邊大逃亡",how:"移動側光讓新生部位繞過遮板，另留一株比較光照方向與強度。",check:"換一座迷宮後會提早轉燈，回放保留舊彎曲與新生長段。",codes:["Dc-Ⅳ-5","探究"]},{id:"A15b",name:"誰碰了含羞草",how:"相機只能存六張照片。安排快拍或間隔攝影，捕捉含羞草閉葉、植物睡眠運動和根的向地生長。",check:"換刺激後會調整拍攝間隔，能設計只改一個條件的觀察。",codes:["Dc-Ⅳ-5"]},{id:"A15c",name:"小獸找涼亭",how:"配置遮蔭和水源，再重播同一隻動物探索環境及重複遇到提示的行為。",check:"移動熱源後會調整環境，能從紀錄分開短期調節與需多次觀察的學習線索。",codes:["Dc-Ⅳ-5","課堂"]}],tease:"移動光源，引導小芽長出迷宮的出口。",tag:"光影迷宮",minutes:5,pause:"把光移向另一邊，先停在下一次生長前。舊的莖段也會整段轉向嗎？"}];var eu=ge(lt(),1);var Se=ge(lt(),1);var Ee=(e,a=0,t=1)=>Math.min(t,Math.max(e,a));function hx(e){let a=e|0||19;return()=>(a=Math.imul(1664525,a)+1013904223>>>0,a/4294967296)}var Z=e=>Array.from({length:e},(a,t)=>t);function ll(e,a=0){let t=Math.pow(10,a);return Math.round(e*t)/t}var Wl=(e,a,t,l)=>Math.hypot(t-e,l-a),gx=(e,a)=>e.includes(a)?e.filter(t=>t!==a):[...e,a];var Lx;function lr(e){Lx=e}function qa(e="tap"){Lx?.(e==="shot"?"toggle":e)}var R=ge(ua(),1),ur=(0,Se.createContext)(null);function ze(){let e=(0,Se.useContext)(ur);if(!e)throw Error("請從遊戲目錄進入。");return e}function Ca(e){let{state:a,setState:t,paused:l}=ze(),[u]=(0,Se.useState)(e),o=(0,Se.useCallback)(f=>{l||t(d=>typeof f=="function"?f(d??u):f)},[l,u,t]);return[a??u,o]}function ul(e,a,t){let{paused:l,step:u,clocks:o}=ze(),f=(0,Se.useId)(),d=(0,Se.useRef)(t),i=(0,Se.useRef)(u);d.current=t,(0,Se.useLayoutEffect)(()=>(e&&o.add(f),()=>{o.delete(f)}),[e,f,o]),(0,Se.useEffect)(()=>{u!==i.current&&(i.current=u,e&&!l&&d.current())},[u,e,l]),(0,Se.useEffect)(()=>{if(l||!e)return;let n=setInterval(()=>{document.hidden||d.current()},a);return()=>clearInterval(n)},[e,a,l])}function ba({title:e,children:a,foot:t,wide:l=!1,theme:u="field"}){return(0,R.jsxs)("div",{className:"quest "+(l?"wide ":"")+"theme-"+u,children:[(0,R.jsxs)("div",{className:"mission-line",children:[(0,R.jsx)("span",{className:"quest-bullet",children:(0,R.jsx)(po,{size:18})}),(0,R.jsx)("span",{children:e})]}),a,t&&(0,R.jsx)("div",{className:"footnote",children:t})]})}function va({children:e,className:a="",style:t}){return(0,R.jsx)("div",{className:"stage "+a,style:t,children:e})}function Ia({children:e,className:a=""}){return(0,R.jsx)("div",{className:"deck "+a,children:e})}function Te({children:e,className:a=""}){return(0,R.jsx)("div",{className:"ctrl-row "+a,children:e})}function $l({name:e,value:a,accent:t}){return(0,R.jsxs)("span",{className:"stat",children:[(0,R.jsx)("small",{children:e}),(0,R.jsx)("strong",{style:{color:t},children:a})]})}function Q({children:e,kind:a="",className:t="",active:l,onClick:u,...o}){return(0,R.jsx)("button",{type:"button",className:"game-btn "+a+" "+t,"aria-pressed":l,onClick:f=>{f.currentTarget.disabled||(qa(),u?.(f))},...o,children:e})}function Re({items:e,value:a,onChange:t,disabled:l=[],name:u="選擇操作"}){return(0,R.jsx)("div",{className:"ctrl-row choices",role:"group","aria-label":u,children:e.map((o,f)=>(0,R.jsx)(Q,{disabled:l.includes(f),active:Array.isArray(a)?a.includes(f):a===f,onClick:()=>t(f),children:o},f))})}function Rt({name:e,value:a,onChange:t,min:l=0,max:u=100,step:o=1,unit:f="",display:d,disabled:i=!1}){return(0,R.jsxs)("label",{className:"slide",children:[(0,R.jsxs)("span",{children:[e,(0,R.jsx)("b",{children:d??ll(a,2)+f})]}),(0,R.jsx)("input",{type:"range","aria-label":e,min:l,max:u,step:o,value:a,disabled:i,onChange:n=>t(n.currentTarget.valueAsNumber)})]})}function bx({move:e}){return(0,R.jsx)("div",{className:"arrows",children:[oo,no,uo,fo].map((a,t)=>(0,R.jsx)(Q,{"aria-label":["往左","往上","往下","往右"][t],onClick:()=>e([-1,0,0,1][t],[0,-1,1,0][t]),children:(0,R.jsx)(a,{size:19})},t))})}function sd(e){let a=e.currentTarget.createSVGPoint();a.x=e.clientX,a.y=e.clientY;let t=e.currentTarget.getScreenCTM();return t?a.matrixTransform(t.inverse()):a}function vx(e){return a=>{let t={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};t[a.key]&&(a.preventDefault(),e(t[a.key][0],t[a.key][1]))}}function Aa({children:e,label:a,w:t=660,h:l=330,className:u="",color:o,...f}){return(0,R.jsx)("svg",{className:"scene "+u,viewBox:"0 0 "+t+" "+l,style:{background:o},role:"img","aria-label":a,...f,children:e})}function Ix({lines:e,max:a=100,min:t=0,h:l=165,xLabel:u="",xMax:o,cursor:f,highlight:d,unit:i="",onPick:n,from:p=0,until:m}){let r=["#087d61","#ce5938","#4763b6","#c5911d","#8156aa"],s=Math.max(1,o??Math.max(...e.map(C=>C.values.length))-1),L=C=>45+580*C/s,S=C=>l-31-(l-48)*Ee((C-t)/(a-t)),T=(0,Se.useId)().replace(/:/g,""),x=m??s,c=C=>f===void 0||!n?C.at(-1):C[f],h=e.map(C=>C.label+" "+(c(C.values)!==void 0?ll(c(C.values),1):"尚無資料")).join("，");function g(C){if(!n)return;let w=Ee(Math.round((sd(C).x-45)/580*s),p,x);f!==w&&n(w)}return(0,R.jsxs)("div",{className:"chart",children:[(0,R.jsxs)("svg",{className:"scene"+(n?" scrub-chart":""),viewBox:"0 0 660 "+l,"aria-label":n?"直接選擇"+u:h,role:n?"slider":"img",tabIndex:n?0:void 0,"aria-valuemin":n?p:void 0,"aria-valuemax":n?x:void 0,"aria-valuenow":n?f:void 0,"aria-valuetext":n?"第 "+f+" 格，"+h:void 0,onPointerDown:C=>{n&&C.isPrimary&&(C.currentTarget.setPointerCapture(C.pointerId),g(C))},onPointerMove:C=>{n&&C.currentTarget.hasPointerCapture(C.pointerId)&&g(C)},onKeyDown:C=>{if(!n)return;let w={ArrowRight:1,ArrowLeft:-1,ArrowUp:1,ArrowDown:-1};(C.key in w||C.key==="Home"||C.key==="End")&&(C.preventDefault(),n(C.key==="Home"?p:C.key==="End"?x:Ee((f??p)+w[C.key],p,x)))},children:[(0,R.jsx)("defs",{children:(0,R.jsx)("clipPath",{id:T,children:(0,R.jsx)("rect",{x:"40",y:"8",width:"594",height:l-29})})}),d&&(0,R.jsx)("rect",{x:45,width:580,y:S(d[1]),height:S(d[0])-S(d[1]),fill:"#daeed3"}),Z(3).map(C=>{let w=t+C*(a-t)/2;return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M45 "+S(w)+"h580",stroke:"#bcd0bf",strokeDasharray:"4 4"}),(0,R.jsx)("text",{x:"36",y:S(w)+5,textAnchor:"end",fontSize:"15",children:ll(w,1)})]},C)}),(0,R.jsxs)("g",{clipPath:"url(#"+T+")",children:[e.map(({values:C,color:w,ghost:M},k)=>(0,R.jsxs)("g",{opacity:M?.5:1,fill:"none",stroke:w||r[k%5],strokeWidth:M?2.5:3.5,strokeDasharray:M?"7 6":["","10 3","3 4","","9 5"][k%5],strokeLinejoin:"round",strokeLinecap:"round",children:[(0,R.jsx)("polyline",{points:C.map((A,B)=>L(B)+","+S(A)).join(" ")}),C.length>0&&(0,R.jsx)("circle",{cx:L(C.length-1),cy:S(C.at(-1)),r:"4.2",fill:"white",strokeDasharray:"none"})]},k)),f!==void 0&&(0,R.jsxs)(R.Fragment,{children:[n&&(0,R.jsx)("rect",{x:L(f)-13,y:"9",height:l-40,width:"26",rx:"9",fill:"#f1b73f",opacity:".28"}),(0,R.jsx)("path",{d:"M"+L(f)+" 10V"+(l-28),stroke:"#283e3b",strokeDasharray:"3 3",strokeWidth:"2"}),n&&e.map((C,w)=>C.values[f]===void 0?null:(0,R.jsx)("circle",{cx:L(f),cy:S(C.values[f]),r:"7",stroke:"#fff",strokeWidth:"2.4",fill:C.color||r[w%5]},w))]})]}),(0,R.jsx)("text",{x:"45",y:l-7,fontSize:"15",children:i||0}),(0,R.jsx)("text",{x:"330",y:l-7,fontSize:"15",textAnchor:"middle",children:u}),(0,R.jsx)("text",{x:"625",y:l-7,fontSize:"15",textAnchor:"end",children:s})]}),(0,R.jsx)("div",{className:"legend",children:e.filter(C=>!C.ghost).map((C,w)=>(0,R.jsxs)("span",{style:{color:C.color||r[w%5]},children:[["●","◆","▲","■","✦"][w%5]," ",C.label," ",c(C.values)!==void 0?ll(c(C.values),1):"—"]},w))})]})}function Ax({title:e,children:a}){return(0,R.jsxs)("div",{className:"mini-note",children:[(0,R.jsx)("strong",{children:e}),(0,R.jsx)("div",{children:a})]})}var N=ge(ua(),1);function qt({x:e=0,y:a=0,k:t=1,flip:l=!1}){return(0,N.jsxs)("g",{transform:"translate("+e+" "+a+") scale("+(l?-t:t)+" "+t+")",strokeLinejoin:"round",strokeLinecap:"round",children:[(0,N.jsx)("path",{d:"M-19-16Q-18-34-2-29C12-28 28-15 27 3Q26 21 45 34L22 25C-4 34-30 14-19-16Z",fill:"#ffdeb1",opacity:".94",stroke:"#9a602a",strokeWidth:"1.5"}),(0,N.jsx)("path",{d:"M-13-12Q-7 9 19 20Q-5 7 0-17",stroke:"#e59634",strokeWidth:"5",fill:"none",opacity:".7"}),[0,1,2,3,4].map(u=>(0,N.jsxs)("g",{children:[(0,N.jsx)("path",{d:"M-8 "+(-5+u*4)+"q-7 7 -18 10",fill:"none",stroke:"#ad7444",strokeWidth:"1.2"}),(0,N.jsx)("circle",{cx:9+Math.sin(u*.6)*9,cy:-15+u*6.5,r:3.7,fill:"#e69542",stroke:"#b0561e",strokeWidth:".7"})]},u)),(0,N.jsx)("path",{d:"M-18-17l-17-8-16 6m16-6-12-9M-13-23l-10-19-20-5m20 5-17 4",fill:"none",stroke:"#875830",strokeWidth:"1.7"}),(0,N.jsx)("path",{d:"M-48-33l-8-6m10 7-8-1m12-13-8-3m16 4-6-7m-3 30-10 1m13 0-9 6m11-24-9 5",fill:"none",stroke:"#b88343"}),(0,N.jsx)("circle",{cx:"-12",cy:"-21",r:"5.8",stroke:"#ffe8be",strokeWidth:"2",fill:"#152925"}),(0,N.jsx)("circle",{cx:"-13",cy:"-23",r:"1.6",fill:"white"}),(0,N.jsx)("path",{d:"M-1-25Q22-18 23 6",fill:"none",stroke:"white",strokeWidth:"2.3",opacity:".85"})]})}function cd({x:e,y:a,k:t=1,flip:l=!1,color:u="#ff984f"}){return(0,N.jsxs)("g",{transform:"translate("+e+" "+a+") scale("+(l?-t:t)+" "+t+")",stroke:"#824b28",strokeWidth:"1.3",strokeLinejoin:"round",children:[(0,N.jsx)("path",{d:"M12 0Q27-14 32-11Q28-1 33 11Q27 15 12 0 M-7-7Q4-21 14-6 M-3 5Q9 19 14 6",fill:"#ffba55"}),(0,N.jsx)("path",{d:"M-24 0Q-13-22 19 0Q-13 21-24 0Z",fill:u}),(0,N.jsx)("path",{d:"M-17 4Q-7 1 11 3Q-6 14-17 4",fill:"#ffe5ae",stroke:"none"}),(0,N.jsx)("circle",{cx:"-13",cy:"-2",r:"4.8",fill:"#fffbed"}),(0,N.jsx)("circle",{cx:"-14",cy:"-2",r:"2.5",fill:"#253d3f",stroke:"none"}),(0,N.jsx)("path",{d:"M-3-1Q-2 2 6 4Q6-1-3-1",fill:"#f68236"}),(0,N.jsx)("path",{d:"M-21 1q3 3 6 1",fill:"none"})]})}function or({x:e,y:a,k:t=1}){return(0,N.jsxs)("g",{transform:"translate("+e+" "+a+") scale("+t+")",stroke:"#285b42",strokeWidth:"1.8",children:[(0,N.jsx)("path",{d:"M1 0L-14 11A37 12 0 1 1 12 11Z",fill:"#8cc84e"}),(0,N.jsx)("path",{d:"M-27-3L20 3M-4 0L16-8",opacity:".4",stroke:"#e1fa93"}),(0,N.jsx)("g",{fill:"#ffafb6",stroke:"#b6506a",strokeWidth:"1.3",children:[-58,-29,0,29,58].map(l=>(0,N.jsx)("path",{transform:"rotate("+l+")",d:"M0-26Q-16-8 0-3Q15-8 0-26Z"},l))}),(0,N.jsx)("ellipse",{cy:"-6",rx:"7",ry:"3",fill:"#ffd352",stroke:"none"})]})}function pd({x:e,y:a,k:t=1,angle:l=0}){return(0,N.jsxs)("g",{transform:"translate("+e+" "+a+") rotate("+l+") scale("+t+")",fill:"#a6d83b",stroke:"#255c32",strokeWidth:"2.4",strokeLinejoin:"round",children:[(0,N.jsx)("path",{d:"M0 6Q-4-20-35-17Q-33 8 0 6Z"}),(0,N.jsx)("path",{d:"M0 6Q7-26 35-21Q34 5 0 6Z"}),(0,N.jsx)("path",{d:"M-22-9L0 6L22-12",fill:"none",strokeWidth:"1.4"}),(0,N.jsx)("circle",{cy:"6",r:"10.4",fill:"#b8e153"}),(0,N.jsx)("path",{d:"M-4 4v2M4 4v2M-2 9q2 3 4 0",fill:"none",strokeLinecap:"round"})]})}function kx({x:e,y:a,scale:t=1,plant:l=!1,green:u=!1}){return(0,N.jsxs)("g",{transform:"translate("+e+" "+a+") scale("+t+")",children:[l&&(0,N.jsx)("rect",{x:"-55",y:"-37",width:"110",height:"74",rx:"7",fill:"#bee788",stroke:"#477c3b",strokeWidth:"5"}),l?(0,N.jsx)("rect",{x:"-50",y:"-32",width:"100",height:"64",rx:"7",fill:"#e5f9b1",stroke:"#217960",strokeWidth:"2"}):(0,N.jsx)("path",{fill:"#fdd3cc",stroke:"#ad5962",strokeWidth:"2.5",d:"M-51-4Q-47-31-17-36Q34-46 48-10Q56 25 24 33Q-35 46-51-4Z"}),l&&(0,N.jsx)("rect",{x:"-17",y:"-22",width:"51",height:"45",rx:"12",fill:"#b8e1df"}),u&&Z(10).map(o=>(0,N.jsx)("ellipse",{cx:-36+o%5*18,cy:o<5?-26:26,rx:"6",ry:"3",fill:"#599f33"},o)),(0,N.jsx)("circle",{cx:l?-31:3,r:"13",fill:"#9966b0",stroke:"#724480",strokeWidth:"2"}),(0,N.jsx)("circle",{cx:l?-28:6,cy:"1",r:"5",fill:"#713787"}),[-22,27].map((o,f)=>(0,N.jsx)("ellipse",{cx:o,cy:f?15:-18,rx:"9",ry:"4",fill:"#f9a351",stroke:"#9f5741"},f))]})}var I=ge(ua(),1),G1=(0,eu.memo)(function(){let a=hx(241);return(0,I.jsx)(I.Fragment,{children:Z(99).map(t=>{let l=Math.floor(t/9)-5,o=(t%9-4)*66+l%2*28,f=l*36;return(0,I.jsxs)("g",{transform:"translate("+o+","+f+")",children:[(0,I.jsx)("rect",{x:"-32.5",y:"-17.7",width:"65",height:"35.4",rx:"4",stroke:"#428797",strokeWidth:"1.8",fill:["#a9e1df","#9bd5e5","#b0e1f3","#a3dce8"][t%4]}),(0,I.jsx)("rect",{x:"-29",y:"-14",width:"58",height:"28",rx:"3",stroke:"#e0f5eb",fill:"none",opacity:".8"}),(0,I.jsx)("ellipse",{cx:a()*38-19,cy:a()*14-7,rx:"7.1",ry:"5",fill:"#7b81aa",stroke:"#395b81"}),Z(8).map(d=>(0,I.jsx)("circle",{cx:a()*56-28,cy:a()*26-13,r:a()*1.5+.75,fill:"#369092",opacity:".43"},d))]},t)})})});function F1(){let{seed:e,say:a,win:t}=ze(),[l,u]=Ca({a:0,b:0,match:!1}),o=e%2===0,f=o?[34,25]:[24,32],d=l.match?[5,5]:o?[4,6.4]:[6.4,4];function i(n,p){u({...l,[n?"b":"a"]:p})}return(0,I.jsxs)(ba,{title:"照片看起來一樣大嗎？把兩張標尺推到細胞左端，量好後挑出實際較長的細胞。",children:[(0,I.jsx)(va,{children:(0,I.jsx)(Aa,{label:"兩張有比例尺的細胞照片",color:"#183e46",h:306,children:[0,1].map(n=>{let p=f[n]*d[n],m=165+330*n,r=10*d[n],s=n?l.b:l.a;return(0,I.jsxs)("g",{children:[(0,I.jsx)("rect",{x:m-150,y:"15",width:"300",height:"275",rx:"18",fill:n?"#f5d8ca":"#b1e5e2"}),(0,I.jsx)("text",{x:m-127,y:"50",fontSize:"25",fontWeight:"700",children:n?"乙":"甲"}),(0,I.jsxs)("g",{transform:"translate("+m+" 132) scale("+p/104+")",children:[(0,I.jsx)("ellipse",{rx:"52",ry:"25",fill:n?"#e78488":"#65bcc5",stroke:n?"#883945":"#245d70",strokeWidth:"2"}),(0,I.jsx)("circle",{cx:"-19",r:"12",fill:"#755883",stroke:"#4b4768",strokeWidth:"2"}),(0,I.jsx)("circle",{cx:"-21",cy:"-1",r:"4",fill:"#453452"})]}),(0,I.jsx)("path",{d:"M"+(m-p/2)+" 130V233 M"+(m+p/2)+" 130V233",stroke:"#294553",strokeDasharray:"5 6"}),(0,I.jsxs)("g",{transform:"translate("+(m+s)+" 214)",children:[Z(5).map(L=>(0,I.jsxs)("g",{children:[L<4&&s+(L+1)*r<149&&(0,I.jsx)("path",{d:"M"+L*r+" 0h"+r,stroke:"#324843",strokeWidth:"4"}),s+L*r<149&&(0,I.jsx)("path",{d:"M"+L*r+"-8v16",stroke:"#324843",strokeWidth:"4"})]},L)),(0,I.jsx)("text",{y:"40",x:r/2,fontSize:"18",textAnchor:"middle",children:"每格 10 μm"}),(0,I.jsx)("circle",{r:"5",fill:"#d95227"})]})]},n)})})}),(0,I.jsxs)(Ia,{children:[(0,I.jsx)(Te,{children:["甲","乙"].map((n,p)=>(0,I.jsx)(Rt,{name:n+" 標尺",value:p?l.b:l.a,min:-135,max:5,display:(0,I.jsx)(So,{size:18}),onChange:m=>i(p,m)},n))}),(0,I.jsxs)(Te,{children:[(0,I.jsx)(Q,{active:l.match,onClick:()=>{let n=l.match?o?[4,6.4]:[6.4,4]:[5,5],p=[l.a,l.b].map((m,r)=>Math.abs(m+f[r]*d[r]/2)<12?-Math.round(f[r]*n[r]/2):m);u({...l,match:!l.match,a:p[0],b:p[1]})},children:"統一照片比例"}),["甲","乙"].map((n,p)=>(0,I.jsxs)(Q,{kind:"main",onClick:()=>{if([l.a,l.b].some((m,r)=>Math.abs(m+f[r]*d[r]/2)>11)){a("標尺起點還沒貼上兩條左虛線，試著滑動標尺。");return}p===(o?0:1)?t("破案！甲約 "+f[0]+" μm、乙約 "+f[1]+" μm。"):a("再看看兩側的標尺各有多長。","miss")},children:[n,"比較長"]},p))]})]})]})}function _1(){let{a:e,seed:a,say:t,win:l}=ze(),u=e==="d",o=e==="a",f=a%2===1,d=(a-1)%4,i=[[-84,-72],[94,-62],[-94,68],[91,65]][d],[n,p]=Ca({x:u?i[0]*.27:0,y:u?i[1]*.22:0,power:u?1:0,focus:o?17:60,light:68,shots:0,scope:0,draw:[],captured:!1,help:!1}),m=(0,eu.useId)().replace(/:/g,""),r=(0,eu.useRef)(null),s=o||u?0:i[0],L=o||u?0:i[1],S=u||o?[1,1.7,2.5][n.power]:[1,2.5,10][n.power],T=(s-n.x)*S,x=(L-n.y)*S,c=!o||n.scope===(f?1:2),h=f?[0,2,4]:[1,2,3],g=f?[[-54,-30],[20,-22],[54,2],[-31,12],[9,37]]:[[-16,3],[0,-86],[50,45],[-49,46],[19,-20]];function C(q){if(!w||!c)return t("先裝好合適的鏡頭，把影像調清楚。");if(!h.includes(q)){t("這一點在標本裡面，找找最外緣。","miss");return}p({...n,draw:gx(n.draw,q)}),t("")}let w=Math.abs(n.focus-60)<=8&&n.light>26&&n.light<94,M=Wl(T,x,0,0)>163,k=(q,Ce)=>p(Ne=>({...Ne,x:Ee(Ne.x+q*10/S,-165,165),y:Ee(Ne.y+Ce*10/S,-155,155)})),A=vx(k);function B(){if(qa("shot"),p({...n,shots:n.shots+1}),!c)return t(f?"細胞很小，換一台適合看薄玻片的顯微鏡。":"想看整隻昆蟲和它的表面，需要更大的立體視野。","miss");if(!w)return t(n.light<27?"光線太暗，影像很難辨認。":n.light>93?"太亮了，輪廓快看不見了。":"影像有些模糊，轉一轉焦距。","miss");if(u){if(n.power===2||Wl(T,x,0,0)+104*S>155)return t("只拍到局部，試著放大觀察範圍。","miss");p({...n,captured:!0,shots:n.shots+1}),l("拍到整隻水蚤！再放大看看眼睛，也可以到池塘找牠。")}else if(o){if(n.draw.length<3)return t("影像清晰了！試著標出標本外緣的三個點。");if(M||n.power>0||Wl(T,x,0,0)>47)return t("照片裁掉了標本邊緣，試試全景。","miss");l("找到標本了，照片和輪廓都很清楚！")}else{if(n.power!==2)return t("委託人想要 400× 的照片。先把橘色目標移到十字中央。");if(M||Wl(T,x,0,0)>73)return t("鏡頭撲了個空！退回低倍讓目標回到視野。","miss");l("找到它了！橘色標記安穩地留在高倍視野。",n.shots===0?["precise"]:[])}}let ce=u||o?["全景","近看","特寫"]:["40×","100×","400×"],He=u?"這裡有隻水蚤！拍一張從觸角到尾端都在畫面裡的全身照。":o?"替"+(f?"植物表皮薄片":"立體的小甲蟲")+"裝好合適的鏡頭，調清楚，標出三個輪廓點再拍照。":"找出橘色標記的細胞，把它移到正中央，換成 400× 拍照。";return(0,I.jsxs)(ba,{title:He,theme:"ocean",foot:u?"水蚤是多細胞動物。切換特寫時，右側的方框會標出放大的部位。":o?"虛擬儀器示意。實際操作請依老師的安全指引。":"拖曳玻片或按方向鍵。複式顯微鏡下，影像移動方向與玻片相反。",children:[(0,I.jsx)(va,{className:"scope",children:(0,I.jsxs)(Aa,{h:370,label:"顯微鏡視野，可以拖動玻片",onKeyDown:A,tabIndex:0,style:{touchAction:"none",cursor:"grab"},onPointerDown:q=>{let Ce=sd(q);q.currentTarget.setPointerCapture(q.pointerId),r.current={x:Ce.x,y:Ce.y,ox:n.x,oy:n.y}},onPointerMove:q=>{if(!r.current)return;let Ce=sd(q),Ne=r.current;p({...n,x:Ee(Ne.ox+(Ce.x-Ne.x)/S,-165,165),y:Ee(Ne.oy+(Ce.y-Ne.y)/S,-155,155)})},onPointerUp:()=>r.current=null,onPointerCancel:()=>r.current=null,onLostPointerCapture:()=>r.current=null,children:[(0,I.jsxs)("defs",{children:[(0,I.jsx)("clipPath",{id:m,children:(0,I.jsx)("circle",{cx:"266",cy:"185",r:"156"})}),(0,I.jsxs)("radialGradient",{id:m+"v",children:[(0,I.jsx)("stop",{offset:".8",stopColor:"#123342",stopOpacity:"0"}),(0,I.jsx)("stop",{offset:"1",stopColor:"#052e40",stopOpacity:".34"})]})]}),(0,I.jsx)("rect",{width:"660",height:"370",fill:"#183f47"}),(0,I.jsx)("circle",{cx:"266",cy:"185",r:"172",fill:"#0c242f",stroke:"#86a9a7",strokeWidth:"3"}),Z(60).map(q=>(0,I.jsx)("path",{transform:"rotate("+q*6+" 266 185)",d:"M266 16v"+(q%5?4:8),stroke:"#7fa4a5",strokeWidth:q%5?1:2},q)),(0,I.jsxs)("g",{clipPath:"url(#"+m+")",children:[(0,I.jsx)("rect",{width:"660",height:"370",fill:u?"#abdedb":"#e2efe1"}),(0,I.jsx)("g",{style:{filter:"blur("+Math.min(7,Math.abs(n.focus-60)*.137)+"px) brightness("+(.36+n.light*.0093)+")"},children:(0,I.jsx)("g",{style:{transform:"translate("+(266-n.x*S)+"px,"+(185-n.y*S)+"px) scale("+S+")",transition:r.current?"none":"transform .35s ease"},children:u?(0,I.jsxs)(I.Fragment,{children:[Z(22).map(q=>(0,I.jsx)("ellipse",{cx:q*119%360-180,cy:q*97%360-180,rx:"7",ry:"4",fill:"#78b752",opacity:".7"},q)),(0,I.jsx)(qt,{k:1.8})]}):o?(0,I.jsxs)(I.Fragment,{children:[f?(0,I.jsx)(kx,{x:0,y:0,scale:1.65,plant:!0,green:!0}):(0,I.jsxs)("g",{stroke:"#25473b",strokeWidth:"5",strokeLinecap:"round",children:[[-1,1].flatMap(q=>[-1,0,1].map(Ce=>(0,I.jsx)("path",{d:"M"+q*20+" "+Ce*40+"l"+q*45+" "+Ce*17+"l"+q*16+" 21",fill:"none"},q+":"+Ce))),(0,I.jsx)("ellipse",{cy:"-45",rx:"39",ry:"40",fill:"#213637"}),(0,I.jsx)("ellipse",{cy:"14",rx:"57",ry:"67",fill:"#df6340"}),(0,I.jsx)("path",{d:"M0-51V82"}),Z(6).map(q=>(0,I.jsx)("circle",{cx:q%2?22:-22,cy:Math.floor(q/2)*33-21,r:"9",fill:"#243437"},q))]}),w&&c&&(0,I.jsx)("g",{transform:f?"scale(1.65)":"",children:g.map(([q,Ce],Ne)=>(0,I.jsxs)("g",{transform:"translate("+q+" "+Ce+") scale("+(f?.64:1)+")",children:[(0,I.jsx)("circle",{r:"12",stroke:"#fff",strokeWidth:"1.8",fill:n.draw.includes(Ne)?"#038253":"#244753"}),(0,I.jsx)("text",{textAnchor:"middle",y:"5",fontSize:"15",fill:"white",children:String.fromCharCode(65+Ne)})]},Ne))}),n.draw.map(q=>(0,I.jsx)("ellipse",{rx:f?96:63,ry:f?69:89,stroke:"#ef8617",strokeWidth:"4",pathLength:"3",strokeDasharray:"1 2",strokeDashoffset:-h.indexOf(q),fill:"none"},q))]}):(0,I.jsxs)(I.Fragment,{children:[(0,I.jsx)(G1,{}),(0,I.jsxs)("g",{transform:"translate("+s+" "+L+")",children:[(0,I.jsx)("circle",{r:"9",fill:"#fc8d32",stroke:"#993e17",strokeWidth:"1.6"}),(0,I.jsx)("circle",{cx:"-2",cy:"-2",r:"3",fill:"#fff3c7"}),(0,I.jsx)("circle",{r:"15",fill:"none",stroke:"#f37324",strokeWidth:"2",strokeDasharray:"8 5"})]})]})})}),(0,I.jsx)("circle",{cx:"266",cy:"185",r:"156",fill:"url(#"+m+"v)"}),(0,I.jsx)("path",{d:"M233 185h22m22 0h22M266 152v22m0 22v22",stroke:"#173b3d",strokeWidth:"2.5"}),(0,I.jsx)("circle",{cx:"266",cy:"185",r:"11",fill:"none",stroke:"#244340",strokeWidth:"1.5",strokeDasharray:"3 3"})]}),(0,I.jsxs)("g",{fill:"#d0e9e0",fontSize:"19",textAnchor:"middle",children:[(0,I.jsx)("text",{x:"535",y:"65",children:"鏡頭視野"}),(0,I.jsx)("text",{x:"535",y:"102",fontSize:"30",fill:"#fff4ad",fontWeight:"bold",children:ce[n.power]}),u?(0,I.jsxs)(I.Fragment,{children:[(0,I.jsx)(qt,{x:535,y:193,k:1.25}),(0,I.jsx)("rect",{x:535-67/S+n.x*.66,y:193-67/S+n.y*.66,width:134/S,height:134/S,stroke:"white",fill:"none",strokeDasharray:"5 3"})]}):(0,I.jsxs)(I.Fragment,{children:[(0,I.jsx)("circle",{cx:"535",cy:"186",r:"60",stroke:"#619d9a",fill:"#14383d",strokeWidth:"2"}),(0,I.jsx)("circle",{cx:"535",cy:"186",r:60/S,stroke:"#aff9d5",fill:"#528877"}),!o&&n.help&&(0,I.jsx)("circle",{cx:535+(s-n.x)*.36,cy:186+(L-n.y)*.36,r:"6",fill:"#ffaf53"})]}),(0,I.jsx)("text",{x:"535",y:"281",fontSize:"17",children:o?"標本觀察":u?"局部定位":M?"目標離開視野":Wl(T,x,0,0)<=7.3*S?"目標已置中":"橘點是目標"}),(0,I.jsx)("text",{x:"535",y:"312",fill:"#b8d9ce",fontSize:"17",children:!u&&!o?"10× 目鏡 × "+[4,10,40][n.power]+"×":w?"輪廓清楚":"調整焦距"})]})]})}),(0,I.jsxs)(Ia,{children:[o&&(0,I.jsx)(Re,{name:"顯微鏡",value:n.scope-1,items:["裝複式鏡頭","裝解剖鏡頭"],onChange:q=>p({...n,scope:q+1})}),(0,I.jsxs)(Te,{children:[(0,I.jsx)(Re,{name:"倍率",items:ce,value:n.power,onChange:q=>{p({...n,power:q}),t("")}}),!o&&!u&&(0,I.jsx)(bx,{move:k}),!o&&!u&&(0,I.jsxs)(Q,{active:n.help,onClick:()=>p({...n,help:!n.help}),children:[(0,I.jsx)(Co,{size:16}),"定位提示"]}),(0,I.jsxs)(Q,{onClick:()=>p({...n,x:0,y:0,power:0}),children:[(0,I.jsx)(io,{size:17}),"回原位"]})]}),(0,I.jsxs)(Te,{children:[(0,I.jsx)(Rt,{name:"焦距",value:n.focus,onChange:q=>p({...n,focus:q})}),o&&(0,I.jsx)(Rt,{name:"光量",value:n.light,onChange:q=>p({...n,light:q})}),o&&(0,I.jsxs)("div",{className:"ctrl-row",style:{width:"100%"},children:[(0,I.jsx)(go,{size:17}),"外緣 ",n.draw.length,"/3",(0,I.jsx)(Re,{items:["A","B","C","D","E"],value:n.draw,onChange:C})]}),(0,I.jsxs)(Q,{kind:"main",onClick:B,children:[(0,I.jsx)(ha,{size:19}),"拍照"]})]})]})]})}function fr(){let{a:e}=ze();return e==="c"?(0,I.jsx)(F1,{}):(0,I.jsx)(_1,{})}var dr=[{first:3,second:7,top:10,side:-1},{first:4,second:8,top:11,side:1}],nr={x:0,lag:0,light:0,changes:0};function Mx(e,a){return{x:e.x+e.lag,lag:a,light:a,changes:e.changes+ +(e.light!==a)}}function ir(e,a,t){let{first:l,second:u,top:o,side:f}=dr[t];return Math.abs(e)>3?"wall":a===l&&e!==2*f||a===u&&e!==-2*f?"gate":a>=o?e===0?"win":"exit":"growing"}var y=ge(ua(),1);function rr({x:e,y:a=33,k:t=1}){return(0,y.jsxs)("g",{transform:"translate("+e+" "+a+") scale("+t+")",stroke:"#ce7a00",strokeWidth:"2",strokeLinecap:"round",children:[Z(8).map(l=>(0,y.jsx)("path",{d:"M18 0h5",transform:"rotate("+l*45+")"},l)),(0,y.jsx)("circle",{r:"13",fill:"#ffdc51"}),(0,y.jsx)("path",{d:"M-4-2v2m8-2v2m-6 3q2 2 4 0",fill:"none"})]})}function V1(){let{mode:e,seed:a,say:t,win:l}=ze(),u=e==="free",o=(a-1)%2,{first:f,second:d,top:i,side:n}=dr[o],[p,m]=Ca({buds:[nr],old:[nr],aim:0,test:0,power:70,auto:!1}),{buds:r,aim:s}=p,L=r.length-1,S=r[L],T=ir(S.x,L,o),x=T!=="growing",c=5-S.changes,h=k=>220+47*k,g=k=>398-328/i*k;function C(){if(x)return;let k=Mx(S,s),A=ir(k.x,L+1,o);m({...p,buds:[...r,k],auto:A==="growing"&&p.auto}),A==="win"?l("穿過兩道遮板，剛好抵達天窗！",k.changes<=4?["corners"]:[]):A!=="growing"?t((A==="gate"?"撞到遮板了。":A==="wall"?"碰到玻璃了。":"錯過天窗了。")+"退回幾天，換燈後要再等一天才看得出轉彎。","miss"):L+1===f||L+1===d?t("鑽過去啦！","ok"):L===0&&t("光已經照過來了。看看接下來新長的一段。")}ul(p.auto&&!x,950,C);let w=[(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(mo,{size:17}),"左燈"]}),(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(ho,{size:17}),"頂燈"]}),(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(xo,{size:17}),"右燈"]})],M=r.map((k,A)=>h(k.x)+","+g(A)).join(" ");return(0,y.jsxs)(ba,{title:"移動燈，引導新芽穿過兩道缺口，抵達天窗。"+(u?"":"最多換五次方向。"),theme:"leaf",foot:"幼苗新長的部位會逐漸向光彎曲。遊戲把這個過程簡化成延遲一天，實際速度依環境與植物而異。",children:[(0,y.jsx)(va,{children:(0,y.jsxs)(Aa,{h:440,label:"兩道遮板的溫室迷宮與另一株比較幼苗",children:[(0,y.jsx)("defs",{children:(0,y.jsxs)("linearGradient",{id:"growth",x2:"0",y2:"1",children:[(0,y.jsx)("stop",{stopColor:"#bfecf4"}),(0,y.jsx)("stop",{offset:"1",stopColor:"#f5f5c9"})]})}),(0,y.jsx)("rect",{width:"660",height:"440",fill:"url(#growth)"}),(0,y.jsx)("rect",{x:"39",y:"59",width:"362",height:"353",fill:"#faffef",rx:"12",opacity:".63",stroke:"#71ba9b",strokeWidth:"4"}),Z(7).map(k=>(0,y.jsx)("line",{x1:h(k-3),x2:h(k-3),y1:"66",y2:"404",stroke:"#a1cdb0",strokeDasharray:"3 5"},k)),Z(i+1).map(k=>(0,y.jsx)("line",{x1:"45",x2:"395",y1:g(k),y2:g(k),stroke:"#a1cdb0",strokeDasharray:"4 5"},k)),(0,y.jsx)("path",{d:"M"+h(s*3)+" 41L"+(h(S.x)+40)+" "+g(L)+"h-80Z",fill:"#ffd755",opacity:".28"}),(0,y.jsx)(rr,{x:h(s*3),y:28}),(0,y.jsx)("rect",{x:"174",y:"49",width:"91",height:"29",rx:"15",fill:"#ffe292"}),(0,y.jsx)("text",{x:"220",y:"70",textAnchor:"middle",fontSize:"18",children:"天窗"}),(0,y.jsx)("path",{d:"M0 388q20-9 42 6h363q13-4 25-1v50H0Z",fill:"#9d6738"}),(0,y.jsx)("path",{d:"M0 388q20-9 42 6h363q13-4 25-1",fill:"none",stroke:"#7cb043",strokeWidth:"8"}),[f,d].map((k,A)=>{let B=h((A===0?2:-2)*n);return(0,y.jsxs)("g",{fill:"#668491",stroke:"#455e64",strokeWidth:"3",children:[(0,y.jsx)("rect",{x:"39",y:g(k)-7,height:"14",width:B-68,rx:"6"}),(0,y.jsx)("rect",{x:B+29,y:g(k)-7,height:"14",width:372-B,rx:"6"}),(0,y.jsx)("path",{d:"M48 "+(g(k)-3)+"H"+(B-37)+" M"+(B+37)+" "+(g(k)-3)+"H393",stroke:"#b7d2dc",strokeWidth:"2"})]},A)}),(0,y.jsx)("polyline",{points:p.old.map((k,A)=>h(k.x)+","+g(A)).join(" "),stroke:"#b17762",strokeDasharray:"6 5",strokeWidth:"9",strokeOpacity:".54",fill:"none"}),(0,y.jsx)("polyline",{points:M,stroke:"#245d34",strokeWidth:"14",strokeLinejoin:"round",fill:"none"}),(0,y.jsx)("polyline",{points:M,stroke:"#8dc64c",strokeWidth:"9",strokeLinejoin:"round",fill:"none"}),r.map((k,A)=>(0,y.jsx)("circle",{cx:h(k.x),cy:g(A),r:"4.1",fill:"#d0ee79"},A)),(0,y.jsx)(pd,{x:h(S.x),y:g(L)-5,angle:S.lag*15,k:.77}),x&&T!=="win"&&(0,y.jsx)("circle",{cx:h(S.x),cy:g(L),r:"24",fill:"none",stroke:"#d74635",strokeWidth:"4",strokeDasharray:"4 4"}),(0,y.jsx)("rect",{x:"439",y:"12",width:"208",height:"416",rx:"19",fill:"#fffef4",opacity:".94"}),(0,y.jsx)("text",{x:"543",y:"51",textAnchor:"middle",fontSize:"21",fontWeight:"700",children:"比較株"}),(0,y.jsx)(rr,{x:543+p.test*63,y:96,k:.6+p.power/170}),(0,y.jsx)("path",{d:"M482 354h122l-18 51h-86Z",fill:"#e79b66",stroke:"#985938",strokeWidth:"3"}),(0,y.jsx)("path",{d:"M543 354Q543 "+(334-L*7)+" "+(543+p.test*6*Math.max(L-1,0)*p.power/100)+" "+(334-L*15),strokeWidth:"10",fill:"none",stroke:"#65a443"}),(0,y.jsx)(pd,{x:543+p.test*6*Math.max(L-1,0)*p.power/100,y:330-L*15,k:.85,angle:p.test*Math.min(L*3,29)*p.power/100}),(0,y.jsxs)("text",{x:"543",y:"387",textAnchor:"middle",fill:"#432d20",fontSize:"19",children:[p.power,"% 亮度"]})]})}),(0,y.jsxs)(Ia,{children:[(0,y.jsxs)(Te,{children:[(0,y.jsx)($l,{name:"溫室 "+(o+1),value:"第 "+L+" 天"}),(0,y.jsx)($l,{name:"可換方向",value:u?"不限":c+" 次"})]}),x&&T!=="win"&&(0,y.jsx)(Q,{kind:"amber",onClick:()=>{let k=p.buds.slice(0,-2);m({...p,old:p.buds,buds:k,aim:k.at(-1).light,auto:!1}),t("虛線是上一次的路。")},children:"回到轉彎前"}),(0,y.jsx)(Re,{name:"迷宮燈光",value:s+1,items:w,disabled:u||c>0?[]:[0,1,2].filter(k=>k!==S.light+1),onChange:k=>{x||m({...p,aim:k-1})}}),(0,y.jsxs)(Te,{children:[(0,y.jsxs)(Q,{disabled:L===0,onClick:()=>{let k=r.slice(0,-1);m({...p,buds:k,aim:k.at(-1).light,auto:!1}),t("")},children:[(0,y.jsx)(zt,{size:16}),"退一天"]}),(0,y.jsxs)(Q,{kind:"main",disabled:x,onClick:C,children:[(0,y.jsx)(Io,{size:17}),"長一天"]}),(0,y.jsxs)(Q,{disabled:x,onClick:()=>m({...p,auto:!p.auto}),children:[p.auto?(0,y.jsx)(tt,{size:18}):(0,y.jsx)(ga,{size:18}),p.auto?"暫停":"連播"]})]}),(0,y.jsxs)("details",{className:"inset",children:[(0,y.jsx)("summary",{children:"比較另一株的光照"}),(0,y.jsx)(Re,{name:"比較株燈光",items:w,value:p.test+1,onChange:k=>m({...p,test:k-1})}),(0,y.jsx)(Rt,{name:"比較株亮度",value:p.power,onChange:k=>m({...p,power:k}),min:20,unit:"%"}),(0,y.jsx)("small",{children:"比較株會依新條件從第一天重算。"})]})]})]})}function X1({x:e,y:a,closed:t=0,k:l=1,root:u=!1,age:o=0}){return(0,y.jsx)("g",{transform:"translate("+e+" "+a+") scale("+l+")",children:u?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("ellipse",{rx:"21",ry:"14",fill:"#ac7849",stroke:"#5e3e28",strokeWidth:"2"}),(0,y.jsx)("path",{d:"M10 8q"+(10+o*27)+" 0 "+(18+48*o-39*t)+" "+t*68,stroke:"#996d4c",strokeWidth:"8",fill:"none",strokeLinecap:"round"}),(0,y.jsx)(pd,{x:-14,y:-9,k:.65})]}):(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("path",{d:"M0-66V56",stroke:"#46763b",strokeWidth:"4"}),[-1,1].map(f=>Z(6).map(d=>(0,y.jsx)("g",{transform:"translate(0 "+(35-d*18)+") rotate("+(19+65*t)*-f+")",children:(0,y.jsx)("ellipse",{cx:f*(28-d*1.8),cy:"0",rx:28-d*1.8,ry:"8.4",fill:d%2?"#82bc40":"#539951",stroke:"#326729",strokeWidth:"1.4"})},d+":"+f)))]})})}var P1=["含羞草遇碰觸","豆科植物入夜","橫放幼根"],Ot=[.5,60,3600,21600],Q1=["0.5 秒","1 分鐘","1 小時","6 小時"];function j1(){let{seed:e,say:a,win:t}=ze(),[l,u]=Ca({kind:(e-1)%3,interval:1,on:!0,shots:0,done:[],ref:!1}),o=[1.5,12e3,84e3][l.kind],f=n=>l.on?Ee(n*Ot[l.interval]/o):0,d=()=>{let n=l.shots+1,p=l.done,m=l.ref;n===6&&(Ot[l.interval]*5/o<.97||!Z(5).some(r=>r*Ot[l.interval]/o>.05&&r*Ot[l.interval]/o<.94)?a(f(5)<.97?"六張用完，變化還不明顯。放慢一點拍。":"兩張之間就變完了，縮短間隔再試。","miss"):l.on?(p=[...new Set([...p,l.kind])],a(p.length<3?"中間過程也拍到了！換個主角試試。":"按「無刺激」在相同間隔補拍一組對照。","ok")):p.includes(l.kind)?(m=!0,a("同一種植物、同一間隔，只有刺激不同。","ok")):a("先拍同一株接受刺激的變化。"),p.length===3&&m&&t("三段不同速度的縮時，加上一組對照。收工！")),qa("shot"),u({...l,shots:n,done:p,ref:m})};ul(l.shots>0&&l.shots<6,280,d);let i=l.shots>0&&l.shots<6;return(0,y.jsxs)(ba,{title:"相機一次只存六張。替三株植物拍下完整的變化過程，再挑一株補拍無刺激對照。",foot:"畫面是縮時示意。含羞草的快速運動和睡眠運動會受膨壓變化影響，根朝向重力的生長則要花更久。",children:[(0,y.jsx)(va,{children:(0,y.jsx)(Aa,{h:350,label:"六格縮時底片",color:"#294744",children:Z(6).map(n=>(0,y.jsxs)("g",{transform:"translate("+(113+n%3*217)+" "+(87+Math.floor(n/3)*171)+")",children:[(0,y.jsx)("rect",{x:"-101",y:"-77",width:"202",height:"155",rx:"12",fill:l.shots>n?l.kind===1&&f(n)>.5?"#bcd3eb":"#fff9d5":"#42605a"}),l.shots>n?(0,y.jsx)(X1,{x:l.kind===2?-20:0,y:-4,closed:f(n),age:Ee(n*Ot[l.interval]/o),k:.82,root:l.kind===2}):(0,y.jsx)("text",{textAnchor:"middle",y:"8",fill:"#b8d4c9",fontSize:"24",children:n+1}),l.shots>n&&(0,y.jsx)("text",{y:"64",textAnchor:"middle",fontSize:"18",children:n===0?"開始":Ot[l.interval]<60?n*.5+" 秒":Ot[l.interval]<3600?n+" 分":n*Ot[l.interval]/3600+" 時"})]},n))})}),(0,y.jsxs)(Ia,{children:[(0,y.jsx)(Re,{items:P1.map((n,p)=>n+(l.done.includes(p)?" ✓":"")),disabled:i?[0,1,2]:[],value:l.kind,onChange:n=>u({...l,kind:n,shots:0,on:!0})}),(0,y.jsx)("div",{className:"brief",children:"每隔多長時間拍一張？"}),(0,y.jsx)(Re,{items:Q1,value:l.interval,disabled:i?Z(4):[],onChange:n=>u({...l,interval:n,shots:0})}),(0,y.jsx)(Re,{items:["有刺激","無刺激"+(l.ref?" ✓":"")],disabled:i?[0,1]:[],value:l.on?0:1,onChange:n=>u({...l,on:!n,shots:0})}),(0,y.jsxs)(Te,{children:[(0,y.jsxs)(Q,{kind:"main",disabled:i,onClick:()=>{qa("shot"),u({...l,shots:1})},children:[(0,y.jsx)(ha,{size:18}),"拍一組"]}),(0,y.jsxs)("strong",{children:[l.shots," / 6 張"]})]})]})]})}function Y1(){let{seed:e,say:a,win:t}=ze(),l=(e-1)%3,[u,o]=Ca({cover:0,water:1,visits:[],sun:l,old:-1,route:[],history:[],auto:!1}),f=r=>42-(r!==u.sun?4:0)-(u.cover===r?6:0)-(u.water===r?3:0),d=Z(3).sort((r,s)=>f(r)-f(s))[0],i=u.route.at(-1),n=u.visits.length;function p(){let r=n===0?[u.sun,(u.sun+1)%3,(u.sun+2)%3]:n===1?[(u.sun+2)%3,u.visits[0]]:[d],s=r[Math.min(u.route.length,r.length-1)],L=s===d,S=[...u.route,s];if(!L){o({...u,route:S});return}if(f(s)>30){o({...u,route:S,auto:!1,visits:[]}),a("小獸還是太熱。把水和涼亭移到遠離熱源的同一區。","miss");return}if(n===2){if(u.old>=0&&u.old!==s){o({...u,route:S,auto:!1,visits:[...u.visits,s],history:[...u.history,S]}),t("小獸看到涼亭標誌就走捷徑。躲熱只要一次，學會捷徑要多次觀察。");return}o({...u,old:s,sun:s,route:[],visits:[],auto:!1,history:[...u.history,S]}),a("熱源換位置了！搬好涼亭後，再看看小獸走幾步。");return}o({...u,visits:[...u.visits,s],route:[],auto:!0,history:[...u.history,S]})}ul(u.auto,620,p);let m=["草地","石坡","河畔"];return(0,y.jsxs)(ba,{title:"把涼亭和水放到合適的位置，讓小獸找到涼快的地方。熱源移動後再觀察三次。",foot:"這是虛構小獸的模擬紀錄。涼亭符號和舒適地點一起重複出現，遊戲設定第三次就認得。",children:[(0,y.jsx)(va,{children:(0,y.jsx)(Aa,{color:"#def2db",label:"三個棲地，熱源、水與涼亭",h:301,children:m.map((r,s)=>(0,y.jsxs)("g",{transform:"translate("+(112+218*s)+" 0)",children:[(0,y.jsx)("rect",{x:"-104",y:"8",width:"208",height:"283",rx:"21",fill:["#bcd98e","#e3d1ae","#9cdcd3"][s]}),(0,y.jsx)("text",{fontSize:"21",y:"43",textAnchor:"middle",children:r}),u.sun===s&&(0,y.jsx)(rr,{x:0,y:80}),u.cover===s&&(0,y.jsxs)("g",{fill:"#c76043",stroke:"#95472c",strokeWidth:"4",children:[(0,y.jsx)("path",{d:"M-72 154L0 108L72 154ZM-55 154v56m110 0v-56"}),(0,y.jsx)("circle",{cy:"138",r:"9",fill:"#ffe3a2"})]}),u.water===s&&(0,y.jsx)("ellipse",{cy:"215",rx:"72",ry:"13",fill:"#479ccd",stroke:"#e6f8ff",strokeWidth:"4"}),i===s&&(0,y.jsxs)("g",{transform:"translate(0 189)",stroke:"#6e4527",strokeWidth:"3",fill:"#f1a959",children:[(0,y.jsx)("path",{d:"M-22 0Q-66-45-67-1Q-56 18-22 14"}),(0,y.jsx)("circle",{cx:"-16",cy:"-15",r:"11"}),(0,y.jsx)("circle",{cx:"16",cy:"-15",r:"11"}),(0,y.jsx)("ellipse",{rx:"29",ry:"23"}),(0,y.jsx)("path",{d:"M-10-2v5m20-5v5M-3 6q3 5 6 0",fill:"none"})]}),(0,y.jsxs)("text",{textAnchor:"middle",fontSize:"24",y:"268",children:[f(s)," °C"]})]},s))})}),(0,y.jsxs)(Ia,{children:[["cover","water"].map((r,s)=>(0,y.jsxs)("div",{children:[s?"飲水池":"小涼亭",(0,y.jsx)(Re,{name:r==="cover"?"涼亭位置":"水源位置",items:m,disabled:u.auto?[0,1,2]:[],value:u[r],onChange:L=>o({...u,[r]:L,route:[],visits:[]})})]},r)),(0,y.jsxs)("div",{className:"brief",children:[u.old===-1?"原熱源":"新熱源"," · 造訪 ",n," / 3 次",i!==void 0?"走了 "+u.route.length+" 步":"準備出發"]}),u.history.length>0&&(0,y.jsx)(Ax,{title:"前幾次出沒地點",children:u.history.slice(-3).map((r,s)=>(0,y.jsxs)("div",{children:["第 ",u.history.length-Math.min(3,u.history.length)+s+1," 次",r.map(L=>m[L]).join(" → ")]},s))}),(0,y.jsxs)(Q,{kind:"main",disabled:u.auto,onClick:()=>o({...u,auto:!0,visits:[],route:[],history:[]}),children:[(0,y.jsx)(ga,{size:18}),"追蹤三次"]})]})]})}function sr(){let{a:e}=ze();return e==="a"?(0,y.jsx)(V1,{}):e==="b"?(0,y.jsx)(j1,{}):(0,y.jsx)(Y1,{})}var Z1=[[55,14,86],[57,44,32],[62,79,11]],wx=["水蚤警報","晴朗平衡","梅雨將近"],Ao=["綠藻","水蚤","小魚"],Dx=["#358118","#a6571d","#2166ac"],cr=(e,a)=>e===2&&a>=8&&a<=11,pr=e=>[{v:[...Z1[e]],change:0}],md=e=>e.at(-1).v.findIndex(a=>a<7),ko=e=>md(e)>=0||e.length>=31;function Mo(e,a,t=!1){if(ko(e))return!1;if(a===0)return!0;let l=e.at(-1).v[2];return(t||au(e)<2)&&(a===-1?l>=25:l<=135)}function mr(e,a,t=0){if(!Mo(e,t,!0))return e;let[l,u,o]=e.at(-1).v,f=e[Math.max(0,e.length-3)].v,d=Ee(o+t*25,0,150),i=[l*(1+.3*(1-l/118)-.00355*u-(cr(a,e.length)?.485:0)),u*(1+.006*(f[0]-57)-.008*(d-32)-.003*(u-44)),d*(1+.003*(f[1]-44)-.0016*(d-32))];return[...e,{v:i.map(n=>Ee(n,0,160)),change:t}]}var au=e=>e.filter(a=>a.change!==0).length;function Tx(e,a={}){let t=pr(e);for(;!ko(t);){let l=a[t.length-1]||0;if(!Mo(t,l))throw Error("不合法的移魚次數或魚量。");t=mr(t,e,l)}return t}function xr(e,a){let t=Math.min(e.length,a.length),l=[];for(let u=1;u<t;u++)e[u].change!==a[u].change&&l.push(u);return{diffs:l,elapsed:l.length?e.length-l[0]:0,valid:l.length===1&&e.length-l[0]>=3}}var v=ge(ua(),1);function zx({day:e=0,rain:a=!1,h:t=190,children:l}){return(0,v.jsxs)(Aa,{h:t,label:"池塘剖面與動態族群示意",children:[(0,v.jsx)("defs",{children:(0,v.jsxs)("linearGradient",{id:"water",x2:"0",y2:"1",children:[(0,v.jsx)("stop",{offset:"0%",stopColor:a?"#a3cfd1":"#caf8df"}),(0,v.jsx)("stop",{offset:"100%",stopColor:a?"#247491":"#36a4ab"})]})}),(0,v.jsx)("rect",{width:"660",height:t,fill:"url(#water)"}),Z(8).map(u=>(0,v.jsx)("path",{d:"M"+(u*100-35)+" 1h55l-112 "+t+"h-26Z",fill:"#f7f9c0",opacity:a?0:.21},u)),Z(24).map(u=>(0,v.jsx)("circle",{cx:(147*u+e)%650,cy:t-(u*33+e*5)%(t-5),r:2+u%6,stroke:"#fff",fill:"none",opacity:".65"},u)),(0,v.jsx)("path",{d:"M0 "+(t-18)+"q100 16 220 8t220 1t220-14v30H0Z",fill:"#448569"}),Z(26).map(u=>(0,v.jsx)("path",{d:"M"+u*27+" "+t+"q-18 -20 4 "+(-25-u%4*8)+"q15 30 -4 "+(25+u%4*8),fill:["#3e965f","#227d5e","#6eae4d"][u%3],opacity:".76"},u)),Z(11).map(u=>(0,v.jsx)("path",{d:"M"+u*63+" 3q14 8 30 2t35-1",stroke:"#ecfffc",strokeWidth:"3",fill:"none"},u)),(0,v.jsx)(or,{x:62,y:23,k:.9}),(0,v.jsx)(or,{x:579,y:29}),l]})}function xd({x:e,y:a,k:t=1}){return(0,v.jsx)("g",{transform:"translate("+e+" "+a+") scale("+t+")",fill:"#9bdb42",stroke:"#346929",strokeWidth:"1.4",children:[0,52,111].map((l,u)=>(0,v.jsx)("ellipse",{transform:"rotate("+l+")",cx:u%2?-6:6,cy:u?3:-4,rx:"7",ry:"4"},l))})}function K1(){let{win:e,say:a,mode:t,seed:l,discover:u}=ze(),[o,f]=Ca({t:0,slot:(l-1)%2,shots:[!1,!1],auto:!0,slow:!1,trail:[]}),d=()=>f(s=>({...s,t:(s.t+1)%60}));ul(o.auto,o.slow?190:92,d);let i=o.slot===0,n=Math.abs(o.t-(24+l%11))*10,p=n<47;function m(){if(qa("shot"),!p){a("還差一點！等食物進入取景框。可以用慢動作或逐格拍。","miss");return}!o.shots[0]&&i&&u("feeding");let s=o.shots.slice();s[o.slot]=!0,f({...o,auto:!1,shots:s}),a(s.every(Boolean)?"兩張都到手了！照能量流動方向接起三張照片。":"拍到了！換個鏡頭看另一頓午餐。","ok")}let r=["小魚","綠藻","水蚤"];return(0,v.jsxs)(ba,{title:"拍下兩次開飯的瞬間，把三種生物照能量傳遞的方向接起來。",theme:"ocean",foot:"水蚤和食物放大示意。食物的部分能量會傳給吃牠的生物。",children:[(0,v.jsx)(va,{children:(0,v.jsxs)(zx,{h:300,day:o.t,children:[(0,v.jsx)("g",{opacity:".65",children:Z(12).map(s=>(0,v.jsx)(xd,{x:30+s*61,y:s%2?42:238,k:.6},s))}),(0,v.jsx)("g",{transform:"translate(0 "+Math.sin(o.t*.11)*15+")",children:i?(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)(qt,{x:388,y:154,k:2.05}),(0,v.jsx)(xd,{x:316-n,y:161,k:1.6})]}):(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)(cd,{x:417,y:145,k:4.5}),(0,v.jsx)(qt,{x:304-n,y:145,k:.53,flip:!0})]})}),(0,v.jsx)("path",{d:"M241 117V85h36m45 0h36v32m0 54v32h-36m-45 0h-36v-32",fill:"none",stroke:p?"#fff164":"white",strokeWidth:"6",strokeLinecap:"round"}),(0,v.jsx)("text",{x:"300",y:"236",fontSize:"21",textAnchor:"middle",fontWeight:"700",fill:"#133d45",children:p?"快拍！":"等待食物…"})]})}),(0,v.jsxs)(Ia,{children:[(0,v.jsx)(Re,{value:o.slot,items:["水蚤鏡頭","小魚鏡頭"].map((s,L)=>s+(o.shots[L]?" ✓":"")),onChange:s=>f({...o,slot:s,t:0,auto:!0})}),(0,v.jsxs)(Te,{children:[(0,v.jsx)(Q,{onClick:()=>f({...o,auto:!o.auto}),children:o.auto?"暫停":"播放"}),(0,v.jsx)(Q,{onClick:()=>f({...o,auto:!1,t:(o.t+1)%60}),children:"逐格"}),(0,v.jsx)(Q,{active:o.slow,onClick:()=>f({...o,slow:!o.slow}),children:"慢動作"}),(0,v.jsxs)(Q,{kind:"main",onClick:m,children:[(0,v.jsx)(ha,{size:18}),"拍照"]})]}),(o.shots.every(Boolean)||t==="free")&&(0,v.jsxs)(v.Fragment,{children:[(0,v.jsxs)(Te,{children:[(0,v.jsx)("strong",{children:o.trail.map(s=>r[s]).join(" → ")||"能量從哪裡來？"}),(0,v.jsxs)(Q,{onClick:()=>f({...o,trail:[]}),children:[(0,v.jsx)(zt,{size:15}),"重接"]})]}),(0,v.jsx)(Aa,{h:92,label:"三張觀察照片，從食物連到攝食者",color:"#d2eae2",children:[0,1,2].map(s=>(0,v.jsxs)("g",{transform:"translate("+(103+220*s)+" 46)",children:[(0,v.jsx)("rect",{x:"-96",y:"-39",width:"192",height:"78",rx:"10",fill:o.trail.includes(s)?"#fff5c6":"#f4fff9"}),s===0?(0,v.jsx)(cd,{x:-39,y:0,k:1.7}):s===1?(0,v.jsx)(xd,{x:-39,y:0,k:2.1}):(0,v.jsx)(qt,{x:-39,k:.73}),(0,v.jsxs)("text",{x:"43",fontSize:"24",textAnchor:"middle",y:"8",children:[o.trail.includes(s)?o.trail.indexOf(s)+1+" · ":"",r[s]]})]},s))}),(0,v.jsx)(Re,{items:r,disabled:o.trail,onChange:s=>{let L=[...o.trail,s];f({...o,trail:L}),L.length===3&&(L.join("")==="120"?e("午餐路線完成了！綠藻 → 水蚤 → 小魚。"):a("箭頭從食物指向吃牠的生物，再比對一次照片。","miss"))}})]})]})]})}var hr=e=>e>0?"移入小魚":e<0?"移走小魚":"觀察";function J1(){let{a:e,seed:a,mode:t,say:l,win:u,done:o}=ze(),f=t==="free",d=e==="c",i=(a-1)%3,[n,p]=Ca(()=>({days:d?Tx(i):pr(i),ghost:[],auto:!1,fast:!1,at:0})),{days:m,ghost:r,auto:s,at:L}=n,S=m.length-1,T=m[S].v,x=md(m),c=ko(m),h=au(m),g=xr(m,r),C=A=>{if(!Mo(m,A,f))return;let B=mr(m,i,A),ce=md(B),He=ko(B),q=S+1,Ce=xr(B,r);p({...n,days:B,at:He?0:Math.max(0,q-4),auto:s&&!He&&!A,fast:He||A?!1:n.fast}),d&&Ce.valid&&!o?u("這條新路線只改了一次決定。先看小魚，再比一比水蚤和綠藻。",["branch"]):He?ce>=0?l(Ao[ce]+"先掉到存續線下！可以倒帶，在更早的一天改變決定。","miss"):d&&!o?l("到了第 30 天。把時間往回拉，只改一個決定。"):d||u("三群都留下來了！"+(au(B)===0?"這回你讓池塘自己找到了平衡。":"回到前幾天，也能試另一種管理方式。"),[...au(B)===0?["calm"]:[],...Ce.valid?["branch","B14c"]:[]]):A&&l(hr(A)+"後，小魚先變，接著留意水蚤。")};ul(s&&!c,n.fast?190:830,()=>C(0));let w=i===0?"小魚很多，水蚤大減。":i===1?"無風無雨，三群暫時平穩。":"第 8～11 天陰雨，綠藻減產。",M=(A,B=!1)=>Ao.map((ce,He)=>({label:ce,values:A.map(q=>q.v[He]),color:Dx[He],ghost:B})),k=S>0&&T.every(A=>A>=7);return(0,v.jsxs)(ba,{title:d?"把時間往回拉，從同一天改一個決定，觀察三天以上。":f?"自由經營你的池塘，調整次數無上限。":"讓三群生物一起活到第 30 天。每次移魚會過一天，只有兩次機會！",theme:"ocean",foot:"玩具模型，數字是各族群的相對指數，低於 7 就判定該群無法存續。食物多寡對繁殖的影響會延後出現。水中圖像數量與尺寸為示意。",children:[(0,v.jsxs)(va,{children:[(0,v.jsxs)(zx,{rain:cr(i,S),day:S,h:180,children:[Z(Math.ceil(T[0]/4)).map(A=>(0,v.jsx)(xd,{x:(37+A*81+S*2)%630+15,y:115+A*33%40,k:.68},A)),Z(Math.ceil(T[1]/6)).map(A=>(0,v.jsx)(qt,{x:30+(A*107+63-S*9+660)%600,y:72+A*41%57,k:.38,flip:A%2===1},A)),Z(Math.ceil(T[2]/9)).map(A=>(0,v.jsx)(cd,{x:42+(A*158+173-S*14+1200)%560,y:27+A*33%63,k:1.04,flip:A%3===0},A))]}),(0,v.jsx)(Ix,{lines:[...M(m),...M(r,!0)],max:Math.max(120,Math.ceil(Math.max(...[...m,...r].flatMap(A=>A.v))/10)*10),xMax:30,xLabel:"模擬日",cursor:L,h:169})]}),(0,v.jsxs)(Ia,{children:[(0,v.jsxs)(Te,{children:[(0,v.jsx)($l,{name:wx[i],value:"第 "+S+" / 30 天"}),(0,v.jsx)($l,{name:"還能移魚",value:f?"無上限":2-h+" 次"})]}),(0,v.jsxs)("div",{className:"brief",children:[c?x>=0?Ao[x]+"只剩 "+ll(T[x],1)+"，跌破存續線。":"三群都活到月底！":w," ",k&&!c&&T.some(A=>A<14)&&"留意 "+Ao[T.findIndex(A=>A<14)]+"！"]}),(0,v.jsx)(Te,{children:[-1,1].map(A=>(0,v.jsxs)(Q,{disabled:!Mo(m,A,f),onClick:()=>C(A),children:[A>0?"＋":"－","小魚 25"]},A))}),(0,v.jsxs)(Te,{children:[(0,v.jsx)(Q,{disabled:c,onClick:()=>{p({...n,auto:!1}),C(0),p(A=>({...A,auto:!1}))},children:"過一天"}),(0,v.jsxs)(Q,{kind:"main",disabled:c,onClick:()=>p({...n,auto:!s}),children:[s?(0,v.jsx)(tt,{size:17}):(0,v.jsx)(ga,{size:17}),s?"暫停":"播放"]}),(0,v.jsxs)(Q,{disabled:c,active:s&&n.fast,onClick:()=>p({...n,fast:s?!n.fast:!0,auto:!0}),children:[(0,v.jsx)(so,{size:18}),s&&n.fast?"原速":"快轉"]})]}),S>0&&(0,v.jsxs)("div",{className:"inset",children:[(0,v.jsx)(Rt,{name:"倒帶到",value:L,max:S-1,unit:" 天",disabled:S<2,onChange:A=>p({...n,at:A,auto:!1})}),(0,v.jsxs)(Te,{children:[(0,v.jsxs)(Q,{onClick:()=>{p({...n,ghost:m,days:m.slice(0,L+1),auto:!1,fast:!1,at:Math.max(0,L-1)}),l("原路線留在虛線。這一天原本選了「"+hr(m[L+1].change)+"」。")},children:[(0,v.jsx)(Lo,{size:17}),"從這天重走"]}),L>0&&(0,v.jsx)(Q,{onClick:()=>{p({...n,days:m.slice(0,1),ghost:m,auto:!1,fast:!1,at:0}),l("保留原路線，重新決定第一天。")},children:"回開局"}),(0,v.jsxs)("small",{children:["退回 ",h-au(m.slice(0,L+1))," 次"]})]})]}),r.length>0&&(0,v.jsxs)("div",{className:"brief",children:["虛線是上一局。",r[S+1]?"當時接著選「"+hr(r[S+1].change)+"」。":"當時記錄到第 "+(r.length-1)+" 天。",g.diffs.length===0?"還沒有分歧。":g.diffs.length===1?"第 "+g.diffs[0]+" 天開始不同。":"改了多次，倒帶再試試。"]})]})]})}var Bx=[["寄居蟹甲","寄居蟹乙","貝殼不足",-1,-1,"兩邊都在搶同一批空殼。"],["傳粉昆蟲","開花植物","花期重疊",1,1,"昆蟲取得食物，植物有更多授粉機會。"],["蜱","哺乳動物","可接觸宿主",1,-1,"蜱吸食血液，宿主受損。"],["附生蕨類","大樹","樹幹有空位",1,0,"蕨類較易取得光，沒有觀察到大樹變化。"],["石縫裡的蝦","小魚","新棲地",1,null,"缺少小魚的記錄，先保留空白。"]];function W1(){let{seed:e,win:a,say:t}=ze(),[l,u]=Ca({i:(e-1)%5,resource:!1,mix:!1,before:!1,after:!1,notes:[-1,-1],done:[]}),o=Bx[l.i],f=l.resource&&l.i!==4?[0,0]:[o[3],o[4]],d=["補足空殼","花期錯開","隔開宿主","不附著樹幹","保留原樣"],i=["受損","沒看出影響","受益","資料不足"],n=()=>{u({...l,[l.mix?"after":"before"]:!0}),qa("shot")};function p(){if(!l.notes.every((r,s)=>r===(f[s]===null?3:f[s]+1)))return t("同一種生物要跟自己分開時的記錄比一比。","miss");if(l.resource){t("條件改了，雙方數字都沒有明顯變化。恢復原來的條件，再找一次交互作用。");return}let m=[...new Set([...l.done,l.i])];u({...l,done:m}),m.length>=2?a("完成兩組觀察！"+o[5]):t(o[5]+" 換一組繼續。","ok")}return(0,v.jsxs)(ba,{title:"幫兩組新鄰居拍下分開與相遇時的紀錄，比較各自的變化。",children:[(0,v.jsx)(va,{children:(0,v.jsx)(Aa,{h:298,color:"#ecf6e9",label:"兩組生物生活狀況比較圖",children:[0,1].map(m=>(0,v.jsxs)("g",{transform:"translate("+(m*325+18)+" 14)",children:[(0,v.jsx)("rect",{width:"300",height:"270",rx:"18",fill:"#fffdf3"}),(0,v.jsx)("text",{x:"150",y:"36",textAnchor:"middle",fontSize:"22",fontWeight:"700",children:o[m]}),[0,1].map(r=>{let s=r?l.mix||l.after:!l.mix||l.before,L=r&&f[m]===null,S=50+(r?(f[m]||0)*26:0);return(0,v.jsxs)("g",{transform:"translate("+(85+r*130)+" 220)",opacity:l.mix===!!r?1:.6,children:[(0,v.jsx)("rect",{y:"-130",x:"-36",height:"130",width:"72",rx:"10",fill:"#ebf0eb"}),s&&!L&&(0,v.jsx)("rect",{y:-S*1.5,height:S*1.5,x:"-36",width:"72",rx:"9",fill:m?"#e58f48":"#4ca488"}),(0,v.jsx)("text",{textAnchor:"middle",y:s&&!L?-S*1.5-8:-46,fontSize:"23",children:s?L?"缺測":S:"？"}),(0,v.jsx)("text",{y:"31",textAnchor:"middle",fontSize:"18",children:r?"相遇":"分開"})]},r)})]},m))})}),(0,v.jsxs)(Ia,{children:[(0,v.jsx)(Re,{items:Bx.map((m,r)=>"組 "+(r+1)+(l.done.includes(r)?" ✓":"")),value:l.i,onChange:m=>u({...l,i:m,after:!1,before:!1,mix:!1,resource:!1,notes:[-1,-1]})}),(0,v.jsxs)(Te,{children:[(0,v.jsx)("strong",{children:l.resource?d[l.i]:o[2]}),l.i!==4&&(0,v.jsx)(Q,{onClick:()=>u({...l,resource:!l.resource,after:!1,notes:[-1,-1]}),children:l.resource?o[2]:d[l.i]}),(0,v.jsx)(Q,{onClick:()=>u({...l,mix:!l.mix}),children:l.mix?"分開":"讓牠們相遇"}),(0,v.jsxs)(Q,{onClick:n,children:[(0,v.jsx)(ha,{size:17}),l.mix?l.after?"已拍相遇":"拍相遇":l.before?"已拍分開":"拍分開"]})]}),l.before&&l.after&&(0,v.jsxs)(v.Fragment,{children:[[0,1].map(m=>(0,v.jsxs)("div",{children:[o[m],(0,v.jsx)(Re,{items:i,value:l.notes[m],onChange:r=>u({...l,notes:l.notes.map((s,L)=>L===m?r:s)})})]},m)),(0,v.jsxs)(Q,{kind:"main",onClick:p,children:[(0,v.jsx)(at,{size:17}),"收進觀察簿 ",l.done.length,"/2"]})]})]})]})}function gr(){let{a:e}=ze();return e==="a"?(0,v.jsx)(K1,{}):e==="d"?(0,v.jsx)(W1,{}):(0,v.jsx)(J1,{})}var Rx={A02:fr,A15:sr,B14:gr},qx="";var Ox=`.play-page {
  max-width: 1160px;
}
.run-head,
.run-title,
.toolbar,
.finish-row,
.below-game,
.mission-picker,
.mission-tabs,
.mission-tabs button,
.tool,
.feedback,
.replay-track,
.notes summary,
.mission-line,
.ctrl-row,
.game-btn,
.meter,
.slide > span,
.seg,
.stat,
.legend,
.arrows,
.crumb {
  display: flex;
  align-items: center;
  gap: 10px;
}
.run-head {
  margin: 15px 0 22px;
  gap: 20px;
}
.run-head > .line,
.run-title > .line,
.toolbar > .line:last-child,
.finish-row > .line {
  margin-left: auto;
}
.crumb {
  font-size: 14px;
  color: var(--muted);
  gap: 5px;
}
.run-title {
  gap: 17px;
  margin: 0 0 19px;
}
.run-cover {
  width: 103px;
  height: 67px;
  border-radius: 17px;
  background: #daeadf;
  overflow: hidden;
  flex-shrink: 0;
}
.title-block {
  min-width: 0;
}
.title-block h1 {
  font-size: 30px;
  line-height: 1.24;
}
.mission-picker {
  margin-top: 5px;
  font-size: 15px;
  color: var(--green);
}
.mission-tabs {
  margin-bottom: 17px;
  gap: 7px;
  flex-wrap: wrap;
}
.mission-tabs button,
.seg button,
.tool {
  min-height: 40px;
  padding: 8px 13px;
  border-radius: 11px;
  color: #4b6159;
  font-size: 15px;
}
.mission-tabs button {
  background: #eef2e8;
  gap: 7px;
}
.mission-tabs button b {
  display: grid;
  place-items: center;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  background: white;
  color: var(--green);
  font-size: 12px;
}
.mission-tabs button[aria-current='page'] {
  background: var(--green);
  color: white;
}
.seg {
  padding: 4px;
  border-radius: 14px;
  background: #e6efe4;
  gap: 1px;
}
.seg button[aria-pressed='true'] {
  color: var(--green);
  background: white;
  box-shadow: 0 1px 4px #14312b20;
}
.seg button {
  min-height: 35px;
  padding: 6px 15px;
}
.game-box {
  background: white;
  border-radius: 24px;
  border: 1px solid var(--line);
  box-shadow: 0 3px 0 #193e3509;
  overflow: hidden;
  position: relative;
}
.toolbar {
  flex-wrap: wrap;
  gap: 5px;
  justify-content: space-between;
  padding: 10px 15px;
  border-bottom: 1px solid #e6ede5;
  background: #fffffb;
}
.tool {
  gap: 7px;
  min-height: 38px;
  padding: 7px 12px;
  white-space: nowrap;
}
.toolbar > .line {
  gap: 4px;
}
.tool:enabled:hover,
.tool[aria-pressed='true'],
.tool.scene-btn {
  background: #e8f4e8;
  color: var(--green);
}
.replay-track {
  background: #fff1c8;
  padding: 8px 20px;
  gap: 10px;
  font-size: 15px;
}
.replay-track input {
  flex: 1;
}
.replay-track span {
  font-variant-numeric: tabular-nums;
}
.play-surface[inert] {
  pointer-events: none;
}
.play-surface {
  padding: 0 21px;
}
.quest {
  display: grid;
  grid-template-columns: minmax(0, 1.72fr) minmax(302px, 1fr);
  gap: 15px 20px;
  align-items: center;
  --soft: #eef6e7;
  --game-accent: #137455;
}
.quest.theme-ocean {
  --soft: #e6f4f4;
  --game-accent: #176972;
}
.quest.theme-sunset {
  --soft: #fff3df;
  --game-accent: #a04f22;
}
.quest.theme-sky {
  --soft: #ecf3fa;
  --game-accent: #335f96;
}
.quest.theme-heart {
  --soft: #faf0eb;
  --game-accent: #b23139;
}
.quest.theme-night {
  --soft: #eeeff9;
  --game-accent: #535797;
}
.quest.wide {
  grid-template-columns: 1fr;
}
.mission-line,
.footnote {
  grid-column: 1/-1;
}
.mission-line {
  padding-top: 16px;
  font-size: 17px;
  line-height: 1.6;
  gap: 9px;
  font-weight: 680;
  color: var(--ink);
}
.quest-bullet {
  display: grid;
  place-items: center;
  background: #ffefbd;
  color: #98540d;
  width: 31px;
  height: 31px;
  border-radius: 10px;
  flex: none;
}
.footnote {
  font-size: 13px;
  color: var(--muted);
  margin-bottom: 2px;
  line-height: 1.68;
}
.stage {
  align-self: center;
  width: 100%;
  position: relative;
  min-width: 0;
  background: var(--soft);
  border-radius: 17px;
  overflow: hidden;
  isolation: isolate;
}
.scene {
  width: 100%;
  height: auto;
  display: block;
  max-width: 100%;
  user-select: none;
  -webkit-user-select: none;
  fill: #1e413b;
  font-family: var(--body);
  font-weight: 600;
}
.scene:focus-visible {
  outline-offset: -5px;
}
.scene text {
  pointer-events: none;
}
.scene [tabindex] {
  cursor: pointer;
}
.scene [tabindex]:focus-visible {
  filter: drop-shadow(0 0 4px #e2a312);
}
.deck {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 19px;
  min-width: 0;
  background: var(--soft);
  border: 1px solid #1a473510;
  border-radius: 18px;
  align-items: stretch;
}
.deck .inset {
  background: #ffffffbb;
  border: 1px solid #37413512;
  padding: 11px 14px;
  border-radius: 14px;
}
.deck .inset > * + * {
  margin-top: 8px;
}
.deck .inset summary {
  font-size: 15px;
  color: var(--game-accent);
}
.ctrl-row,
.arrows {
  flex-wrap: wrap;
  gap: 8px;
}
.ctrl-row > .choices {
  display: contents;
}
.ctrl-row > .game-btn,
.ctrl-row > .stat {
  flex: auto;
}
.game-btn {
  gap: 7px;
  min-width: 42px;
  min-height: 44px;
  border-radius: 12px;
  justify-content: center;
  background: white;
  box-shadow: 0 2px 0 #2461431a;
  border: 1px solid #cbdcd2;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.36;
  padding: 10px 13px;
  text-align: center;
  color: #294d3f;
}
.game-btn:not(:disabled):hover {
  background: #fafffb;
  border-color: #7cba96;
  box-shadow: 0 3px 0 #36674d25;
  transform: translateY(-1px);
}
.game-btn[aria-pressed='true'],
.game-btn[aria-pressed='true']:enabled:hover {
  background: #d3f1d8;
  border-color: #2c8c5b;
  color: #075334;
  box-shadow: inset 0 0 0 1.3px #2c8c5b;
}
.game-btn.main,
.game-btn.main:enabled:hover {
  color: white;
  background: var(--green);
  border-color: var(--green);
  box-shadow: 0 3px 0 #004b39;
}
.game-btn.main:enabled:hover {
  background: #086647;
}
.game-btn.amber,
.game-btn.amber:enabled:hover {
  background: #ffd15b;
  color: #533c07;
  border-color: #e7ae2a;
  box-shadow: 0 3px 0 #d9a12a;
}
.game-btn.soft {
  background: #f8fff3;
}
.game-btn.red {
  background: #fff0e9;
  color: #a43c30;
  border-color: #db9789;
}
.game-btn.plain {
  box-shadow: none;
  background: transparent;
  border-color: transparent;
  color: var(--green);
}
.game-btn:enabled:active {
  transform: translateY(2px);
  box-shadow: none;
}
.arrows {
  gap: 5px;
  flex: auto;
  flex-wrap: nowrap;
}
.arrows .game-btn {
  padding: 9px;
  flex: auto;
}
.stat {
  flex-direction: column;
  align-items: flex-start;
  background: #ffffffb3;
  border-radius: 11px;
  gap: 1px;
  padding: 9px 13px;
}
.stat small {
  font-size: 13px;
  font-weight: 600;
}
.stat strong {
  color: var(--game-accent);
  font-size: 18px;
  font-weight: 760;
  font-variant-numeric: tabular-nums;
}
.slide {
  display: block;
  min-width: 110px;
  flex: 1 1 112px;
  line-height: 1.38;
}
.slide > span {
  font-size: 15px;
  justify-content: space-between;
  font-weight: 650;
  gap: 4px;
}
.slide b {
  color: var(--game-accent);
  font-size: 15px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.slide input {
  width: 100%;
  height: 29px;
  display: block;
  margin: 1px 0 0;
  touch-action: pan-y;
}
.meter {
  gap: 9px;
  font-size: 14px;
  font-weight: 640;
}
.meter > div {
  position: relative;
  flex: 1;
  min-width: 45px;
  background: #fff;
  height: 13px;
  border-radius: 20px;
  box-shadow: 0 0 0 1px #153e321a;
}
.meter > div > b {
  display: block;
  border-radius: 20px;
  height: 100%;
  transition: width 0.18s;
}
.meter > div > i {
  position: absolute;
  background: #badb813b;
  border-left: 2px solid #446916;
  border-right: 2px solid #446916;
  top: -3px;
  bottom: -3px;
  z-index: 1;
}
.meter > strong {
  min-width: 3ch;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.brief {
  color: #3f5a4c;
  font-size: 15px;
  line-height: 1.6;
}
.chart {
  padding: 5px 4px 10px;
  border-radius: 13px;
  overflow: hidden;
  background: #fffdf6;
}
.stage > .chart {
  border-radius: 0;
}
.legend {
  flex-wrap: wrap;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  gap: 7px 17px;
}
.feedback {
  min-height: 17px;
  line-height: 1.6;
  gap: 8px;
  font-size: 15px;
  margin: 6px 21px 10px;
}
.feedback:empty {
  min-height: 1px;
  margin: 0 21px 19px;
}
.feedback:not(:empty) {
  padding: 11px 14px;
  border-radius: 13px;
  margin: 12px 21px 19px;
  background: #f3f6ef;
}
.feedback.ok {
  background: #e4f5e3;
  color: #0a6740;
}
.feedback.miss {
  background: #fff1db;
  color: #944819;
}
.finish-row {
  padding: 15px 21px;
  flex-wrap: wrap;
  border-top: 1px solid var(--line);
  background: #fffcf2;
}
.below-game {
  justify-content: space-between;
  align-items: flex-start;
  margin: 13px 4px 0;
  gap: 20px;
}
.notes {
  flex: 1;
  color: var(--fg);
}
.notes summary {
  min-height: 40px;
  font-size: 15px;
  list-style: none;
  width: max-content;
}
.notes[open] summary svg:last-child {
  transform: rotate(180deg);
}
.notes summary::-webkit-details-marker {
  display: none;
}
.notes .flex-list {
  gap: 10px;
  padding: 18px;
  border-radius: 15px;
  background: #eef4e9;
}
.room-code {
  letter-spacing: 0.04em;
  font-size: 20px;
  color: var(--green);
}
.projecting {
  padding: 0;
}
.projecting > .top,
.projecting > .foot {
  display: none;
}
.project {
  max-width: 1610px;
  width: 96%;
}
.project .run-head {
  margin: 12px 0;
}
.project .mission-picker {
  font-size: 19px;
}
.project .run-title {
  margin-bottom: 11px;
}
.project .title-block {
  display: flex;
  gap: 20px;
  align-items: center;
}
.project .deck {
  font-size: 18px;
}
.project .deck button,
.project .brief,
.project .tool,
.project .feedback,
.project .slide span {
  font-size: 18px;
}
.project .mission-line {
  font-size: clamp(19px, 1.55vw, 25px);
}
.project .toolbar {
  padding: 6px 12px;
}
.project .quest:not(.wide) {
  grid-template-columns: minmax(0, 1.65fr) minmax(332px, 1fr);
}
.project .footnote {
  font-size: 16px;
}
@media (max-width: 1020px) {
  .play-surface {
    padding: 0 15px;
  }
  .quest,
  .project .quest:not(.wide) {
    grid-template-columns: minmax(0, 1.5fr) minmax(289px, 1fr);
    gap: 14px;
  }
  .deck {
    gap: 11px;
    padding: 14px;
  }
  .game-btn {
    font-size: 14px;
    padding: 9px 10px;
  }
  .run-title {
    gap: 13px;
  }
  .title-block h1 {
    font-size: 26px;
  }
  .stat {
    padding: 8px 12px;
  }
  .stat strong {
    font-size: 17px;
  }
  .run-title .line {
    gap: 5px;
  }
  .project .title-block {
    display: block;
  }
  .feedback:not(:empty) {
    margin: 12px 15px 15px;
  }
  .project .deck button {
    font-size: 16px;
  }
}
@media (max-width: 800px) {
  .quest,
  .project .quest:not(.wide) {
    grid-template-columns: 1fr;
  }
  .quest .stage {
    max-width: 630px;
    margin: auto;
  }
  .play-page {
    width: min(94%, 675px);
  }
  .run-head {
    gap: 9px;
    margin: 11px 0 16px;
  }
  .run-head .crumb,
  .run-cover,
  .mission-tabs {
    display: none;
  }
  .run-head .text-link {
    font-size: 14px;
    gap: 4px;
  }
  .run-head .btn {
    min-height: 39px;
    font-size: 14px;
    gap: 6px;
    padding: 7px 11px;
  }
  .run-title,
  .project .run-title {
    margin: 0 0 15px;
    flex-wrap: wrap;
  }
  .title-block h1 {
    font-size: 25px;
  }
  .mission-picker {
    font-size: 15px;
    gap: 6px;
    min-height: 33px;
  }
  .seg button {
    font-size: 14px;
    padding: 6px 11px;
  }
  .below-game {
    gap: 9px;
  }
  .below-game .text-link {
    font-size: 14px;
  }
  .deck,
  .project .deck {
    gap: 13px;
    font-size: 16px;
  }
  .deck .game-btn,
  .project .deck .game-btn {
    font-size: 15px;
  }
  .project .tool,
  .project .brief,
  .project .feedback,
  .project .slide span,
  .project .mission-picker {
    font-size: 16px;
  }
  .project .footnote {
    font-size: 14px;
  }
  .toolbar {
    padding: 7px 10px;
    gap: 4px;
  }
  .mission-line,
  .project .mission-line {
    font-size: 16px;
    padding-top: 12px;
  }
  .game-box {
    border-radius: 20px;
  }
  .tool {
    padding: 7px 10px;
    gap: 6px;
  }
  .project .quest .stage {
    max-width: none;
  }
  .replay-track {
    font-size: 14px;
    gap: 4px;
    padding: 7px 12px;
  }
  .replay-track input {
    min-width: 45px;
  }
  .finish-row {
    padding: 13px 15px;
  }
  .arrows {
    max-width: 270px;
  }
}
@media (max-width: 540px) {
  .play-page {
    width: 95.5%;
  }
  .run-head,
  .run-title,
  .project .run-title {
    margin: 9px 5px 11px;
    gap: 7px;
  }
  .run-head .line {
    gap: 7px;
  }
  .run-head .btn {
    font-size: 13px;
    padding: 8px 9px;
    gap: 5px;
  }
  .run-head .text-link svg,
  .run-head .btn svg {
    width: 16px;
  }
  .run-head .text-link {
    font-size: 13px;
  }
  .title-block h1 {
    font-size: 23px;
  }
  .mission-picker,
  .project .mission-picker {
    font-size: 14px;
    min-height: 30px;
    gap: 3px;
    margin-top: 2px;
  }
  .run-title > .line > .icon-btn {
    display: none;
  }
  .seg {
    padding: 3px;
  }
  .seg button {
    font-size: 13px;
    min-height: 35px;
    padding: 5px 9px;
  }
  .toolbar,
  .toolbar > .line {
    gap: 2px;
  }
  .toolbar {
    padding: 6px 8px;
  }
  .tool,
  .project .tool {
    min-height: 39px;
    padding: 6px 7px;
    gap: 4px;
    font-size: 13px;
  }
  .tool svg {
    width: 15px;
  }
  .scene-btn svg:first-child {
    display: none;
  }
  .quest,
  .project .quest:not(.wide) {
    gap: 10px;
  }
  .play-surface {
    padding: 0 10px;
  }
  .mission-line,
  .project .mission-line {
    font-size: 15px;
    gap: 8px;
    padding-top: 10px;
  }
  .quest-bullet {
    width: 26px;
    height: 26px;
  }
  .quest-bullet svg {
    width: 16px;
  }
  .stage,
  .deck {
    border-radius: 14px;
  }
  .deck {
    gap: 11px;
    padding: 12px;
  }
  .ctrl-row {
    gap: 7px;
  }
  .deck .game-btn,
  .project .deck .game-btn {
    font-size: 14px;
    padding: 9px;
    gap: 5px;
    min-height: 44px;
  }
  .deck .arrows .game-btn {
    padding: 6px;
  }
  .arrows {
    max-width: none;
  }
  .stat small {
    font-size: 12px;
  }
  .stat strong {
    font-size: 16px;
  }
  .stat {
    padding: 7px 10px;
  }
  .feedback:not(:empty) {
    font-size: 14px;
    margin: 10px 10px 12px;
    padding: 10px;
    gap: 6px;
  }
  .feedback:empty {
    margin-bottom: 12px;
  }
  .footnote {
    font-size: 12px;
    line-height: 1.6;
  }
  .legend {
    gap: 6px 14px;
    font-size: 13px;
  }
  .below-game {
    flex-wrap: wrap;
  }
  .notes summary {
    font-size: 14px;
    gap: 6px;
  }
  .notes[open] {
    min-width: 100%;
  }
  .brief,
  .slide > span,
  .slide b {
    font-size: 14px;
  }
  .finish-row {
    padding: 10px 12px;
  }
  .finish-row .btn {
    font-size: 14px;
    padding: 7px 11px;
  }
  .room-code {
    font-size: 17px;
  }
  .deck summary {
    font-size: 14px;
  }
}
@media (max-width: 390px) {
  .tool,
  .project .tool {
    padding: 6px 5px;
    font-size: 12px;
  }
  .toolbar {
    padding: 5px;
  }
  .tool svg {
    width: 14px;
  }
  .tool:nth-child(2) svg {
    display: none;
  }
  .run-head .btn {
    font-size: 12px;
    padding: 6px 7px;
  }
  .run-title {
    align-items: start;
  }
  .seg button {
    font-size: 12px;
    padding: 5px 7px;
  }
  .title-block h1 {
    font-size: 21px;
  }
  .deck {
    padding: 10px;
  }
  .feedback:not(:empty) {
    font-size: 13px;
  }
  .meter {
    font-size: 13px;
  }
  .quest-bullet {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
.hit {
  cursor: pointer;
  touch-action: manipulation;
  outline: none;
}
.hit[aria-disabled='true'] {
  cursor: default;
  opacity: 0.46;
}
.scene .hit:focus-visible,
.scene .hit:not([aria-disabled='true']):hover {
  filter: drop-shadow(0 0 3px #ffb625) brightness(1.04);
}
.hit:active {
  opacity: 0.78;
}
.inventory {
  display: grid;
  gap: 9px;
}
.inventory .game-btn {
  min-width: 0;
  padding: 9px 6px;
  overflow-wrap: anywhere;
}
.mini-note {
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: #ffffffb5;
  padding: 12px 15px;
  border-radius: 14px;
  color: var(--fg);
  line-height: 1.55;
  font-size: 15px;
}
.mini-note > strong {
  color: var(--game-accent);
  font-weight: 730;
}
.ping {
  transform-origin: 0 0;
  animation: ping 1.45s ease-out infinite;
}
@keyframes ping {
  0% {
    transform: scale(1);
    opacity: 0.9;
  }
  to {
    transform: scale(1.85);
    opacity: 0;
  }
}
.play-surface[inert] * {
  animation-play-state: paused !important;
}
.stage.padded {
  padding: 15px;
}
.stage .board-head {
  font-size: 17px;
  padding: 14px 17px 5px;
  display: flex;
  justify-content: space-between;
}
.deck .mini-note .ctrl-row {
  margin-top: 8px;
}
.deck .ctrl-row .slide {
  min-width: 120px;
}
.stage .ctrl-row {
  padding: 10px 12px;
}
.stage .legend {
  padding: 4px 10px;
}
.stage .trail-block {
  background: #fffdf6;
}
.stage-grid {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fit, minmax(126px, 1fr));
  padding: 12px;
}
.stage-grid .game-btn {
  flex-direction: column;
  padding: 8px;
}
.stage-grid svg {
  display: block;
}
.stage h4 {
  font-size: 18px;
}
.stage small {
  font-size: 14px;
  color: var(--fg);
}
.stage .game-btn[aria-pressed='true'] {
  box-shadow: 0 0 0 2px #18895c;
}
.stage-grid .game-btn:disabled {
  opacity: 0.64;
}
.stage .caption {
  font-size: 15px;
  padding: 9px 15px;
  line-height: 1.6;
  color: #3a584f;
}
.tone-ok {
  color: #0d724e;
}
.tone-miss {
  color: #ac4915;
}
.input-num {
  border-radius: 12px;
  border: 1px solid #b8d2c5;
  padding: 10px;
  font-size: 17px;
  min-width: 60px;
  flex: 1;
  max-width: 100%;
  background: white;
}
.stack {
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.deck .brief strong {
  color: var(--game-accent);
}
.micro-photo img {
  background: #112a27;
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1.9;
  object-fit: contain;
}
.photo-credit {
  font-size: 13px;
  padding: 9px;
  text-align: center;
  line-height: 1.7;
  color: #355545;
  overflow-wrap: anywhere;
}
.photo-credit a {
  text-decoration: underline;
  color: inherit;
}

.project .run-head .sound {
  display: inline-flex;
}
@media (max-width: 400px) {
  .project .run-head {
    flex-wrap: wrap;
  }
  .project .run-head .sound {
    min-width: 34px;
    width: 34px;
    height: 34px;
  }
  .project .run-head .btn {
    gap: 4px;
  }
}

.scrub-chart {
  touch-action: pan-y;
  cursor: ew-resize;
}
.scrub-chart:focus-visible {
  outline: 3px solid var(--green);
  border-radius: 9px;
}

.explore-bar,
.loot,
.field-stamp {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.explore-bar {
  padding: 6px 20px;
  background: #edf5e6;
  border-block: 1px solid #dcebd1;
}
.explore-bar .tool {
  background: #fff;
  border: 1px solid #d0dec5;
  color: #1d6041;
}
.explore-bar small {
  font-size: 13px;
  color: #306747;
}
.field-stamp {
  background: #fffdf5;
  border-radius: 13px;
  border: 2px solid #deb66a;
  box-shadow: 0 3px #e7d8a3;
  color: var(--ink);
  padding: 6px 13px 6px 7px;
  text-align: left;
}
.field-stamp img {
  width: 65px;
  height: 49px;
  object-fit: cover;
  border-radius: 9px;
}
.field-stamp span {
  display: grid;
  gap: 1px;
  font-size: 15px;
}
.field-stamp small {
  color: #885613;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.1em;
}
@media (prefers-reduced-motion: no-preference) {
  .field-stamp {
    animation: stamp-in 0.32s ease-out;
  }
  @keyframes stamp-in {
    from {
      transform: translateY(-6px) rotate(-7deg) scale(0.86);
      opacity: 0.3;
    }
    70% {
      transform: rotate(2deg) scale(1.025);
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
}
@media (max-width: 650px) {
  .explore-bar {
    padding: 7px;
    gap: 5px;
  }
  .explore-bar .tool {
    font-size: 13px;
    min-height: 38px;
    padding-inline: 8px;
  }
  .finish-row .loot {
    width: 100%;
    justify-content: space-between;
  }
}
`;var Ux=`:host{
  --ink:#282243;--green:#207466;--dark:#15554b;--fg:#33424a;--muted:#58536a;
  --line:#d0ccbc;--bg:#f8f7ea;--cream:#fff4d6;--pale:#deeee0;--paper:#fffdf2;--amber:#ffc452;
  --body:"PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;
  color:var(--ink);font:550 16px/1.48 var(--body);display:block;overflow:hidden;background:#fff9e9;
  color-scheme:light;
}
*{box-sizing:border-box;min-width:0}
p,h2,h3{margin:0}
svg{display:block;flex:none}
button,input{color:inherit;font:inherit;accent-color:var(--green)}
button{border:none;background:none;margin:0;padding:0;line-height:1.38;font-weight:700;
  cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:disabled{cursor:default;opacity:.52}
:focus-visible{outline:3px solid #5953ec;outline-offset:2px}
button:active:enabled{transform:translateY(2px)}
.head,.level,.level b,.modes,.prize,.halt,.recovery{display:flex;align-items:center;justify-content:center}
.head{padding:12px 20px;gap:12px;justify-content:space-between;background:var(--tint,#d2f1df);border-bottom:3px solid var(--ink)}
.level{gap:10px;text-align:left}
.level b{font:22px/1 var(--pixel);color:#fff3c6;background:var(--ink);min-width:36px;height:34px}
.level h2{font:24px/1.3 var(--pixel)}
.level:hover{color:#8e3c23}
.modes{padding:3px;gap:2px;background:#fff8e4;border:2px solid var(--ink)}
.modes button{font-size:15px;min-height:33px;white-space:nowrap;padding:3px 12px}
.modes button[aria-pressed=true]{background:var(--ink);color:white}
.sandbox{padding:6px 16px;background:#ffefc4;color:#804023;font-size:14px;text-align:center}
.work{position:relative;padding-bottom:15px}
.halt{position:absolute;inset:0;background:#1e1d4482;z-index:2;padding:15px}
.halt .game-btn{position:sticky;top:8px;bottom:8px;font:22px var(--pixel);padding:16px 22px}
.replay-track{position:sticky;bottom:0;margin-top:10px;border-block:2px solid var(--ink);z-index:2;flex-wrap:wrap}
.play-surface{padding-inline:18px}
.quest,.quest.theme-ocean,.quest.theme-sky,.quest.theme-sunset{--soft:#f2ecd9;--game-accent:#423762}
.quest{gap:12px 17px}
.mission-line{padding-top:12px;font-size:16px;font-weight:650}
.quest-bullet{border-radius:0}
.stage{border:2px solid #372e52;background:#e1ecde;border-radius:4px}
.deck{border:0;padding:14px;gap:12px;border-radius:4px}
.deck .inset{border-radius:3px}
.game-btn{border-radius:4px;box-shadow:0 2px #36284c;border:2px solid #36284c;background:#fffdf3;color:var(--ink);padding:7px 10px}
.game-btn:enabled:hover{border-color:#433452;box-shadow:0 3px #36284c;background:#fff2bd}
.game-btn[aria-pressed=true],.game-btn[aria-pressed=true]:enabled:hover{color:#fffaf2;background:#594984;border-color:var(--ink);box-shadow:inset 0 -3px #43395f}
.game-btn.main,.game-btn.main:enabled:hover,.game-btn.amber,.game-btn.amber:enabled:hover{
  background:#ffcb59;color:#34223e;border-color:#302445;box-shadow:0 3px #39274c,inset 0 -3px #ed9846}
.game-btn.main:hover,.game-btn.amber:hover{filter:brightness(1.05)}
.stat,.meter>div,.feedback:not(:empty){border-radius:4px}
.feedback:not(:empty){margin:0 18px 12px;padding:10px 14px;font-size:16px}
.feedback.tip{background:#eee8fc;color:#44336f}
.feedback.miss{color:#842e20;background:#ffe3c3}
.feedback.ok{background:#daedcf}
.prize{gap:10px;flex-wrap:wrap;padding:3px 16px 14px}
.prize b{color:#214c4c;font:22px var(--pixel);margin-right:auto}
.toolbar{padding:6px 13px;gap:4px;border-top:2px solid var(--ink);background:#f2ecd9;justify-content:flex-end}
.toolbar .tool{font:16px/1.35 var(--pixel);color:#342845;border-radius:3px}
.tool:enabled:hover,.tool[aria-pressed=true]{background:#fdd78c;color:var(--ink)}
.recovery{gap:12px;padding:24px;flex-wrap:wrap}
@media(max-width:800px){
 .head{padding:10px 12px;gap:8px;flex-wrap:wrap}
 .level{gap:6px}.level h2{font-size:21px}.level b{min-width:30px;height:30px;font-size:18px}
 .modes button{min-height:29px;padding:4px 9px;font-size:14px}
 .play-surface{padding:0 12px}
 .deck .game-btn{min-height:42px;padding:7px 9px}
 .deck{gap:10px;padding:10px}
 .mission-line{font-size:15px;line-height:1.45;padding-top:8px}
 .quest{gap:10px}
 .toolbar{padding:5px 8px;justify-content:center}
 .toolbar .tool{font-size:15px;padding:6px 8px;gap:4px}
 .feedback:not(:empty){margin:0 10px 10px;padding:9px 11px}
 .work{padding-bottom:12px}
}
@media(max-width:540px){
 .modes{margin-left:auto}
 .head{padding:9px}
 .level h2{font-size:19px}
 .modes button{min-height:28px;padding:4px 7px;font-size:13px}
 .play-surface{padding:0 8px}
 .deck{padding:8px}
 .deck .game-btn{font-size:14px;padding:6px 7px;gap:4px}
 .mission-line{font-size:14px}
 .quest-bullet{width:25px;height:25px}
 .prize{padding-inline:10px;gap:6px}
 .prize b{font-size:19px}
 .replay-track{padding:8px 10px}
 .replay-track .game-btn{min-height:34px;font-size:14px}
 .slide input{min-height:30px}
}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
/* Horizontal groups share width, vertical slider stacks only use their content height. */
.deck>.slide{flex:0 0 auto;min-width:0}
.feedback,.prize{scroll-margin-block:12px}
.game-name{display:none}
@media(max-width:730px){
 .level .game-name{font:600 13px/1.4 var(--body);margin-bottom:2px;display:block;color:#405465}
 .level h2{font-size:18px}
 .level{flex:1}
 .level h2{flex:1}
 .level svg{flex-shrink:0}
 .modes{flex:none}
}
@media(max-width:359px){
 .head{gap:5px;padding-inline:7px}
 .modes button{padding-inline:5px}
 .level{gap:4px}
 .level b{font-size:16px;min-width:26px;height:26px}
 .level h2{font-size:16px}
 .level .game-name{font-size:12px}
 .level>svg{display:none}
}
`;var D=ge(ua(),1),yr=(e=1)=>({v:1,seed:e,paused:!1,frame:{state:null,notice:{text:"",tone:"tip"}},marker:null,result:""}),Lr=()=>({won:!1,found:[]}),Ex=(e,a)=>{if(a.moving!==void 0)return a.moving;let t=a.state;return t?t.auto===!0||e==="A15b"&&!!t.shots&&t.shots<6:e==="B14a"};function Nx(e){let[a,t]=e.split("/"),l=id.find(o=>o.id===a.slice(0,-1)),u=l.missions.findIndex(o=>o.id===a);return{g:l,i:u,m:l.missions[u],free:t==="free"}}var Sr=class extends se.Component{state={error:!1};static getDerivedStateFromError(){return{error:!0}}render(){return this.state.error?(0,D.jsxs)("div",{className:"recovery",children:[(0,D.jsx)("h2",{children:"這一關載入時遇到問題"}),(0,D.jsx)("p",{children:"可以重開這一關，其他關卡和已取得的發現都會保留。"}),(0,D.jsx)("button",{className:"game-btn main",onClick:this.props.ctx.restart,children:"重開這一關"}),(0,D.jsx)("button",{className:"game-btn",onClick:this.props.ctx.choose,children:"去別關"})]}):this.props.children}};function aL({ctx:e,handle:a}){let{g:t,m:l,i:u,free:o}=Nx(e.slot),f=Rx[t.id],[d,i]=(0,se.useState)(()=>{let U=e.record().save;return U?{...U,paused:U.paused||Ex(l.id,U.frame)}:yr()}),[n,p]=(0,se.useState)(0),[m,r]=(0,se.useState)(null),s=(0,se.useRef)(new Set).current,L=(0,se.useRef)([]),S=(0,se.useRef)(Lr()),T=(0,se.useRef)(!!d.result),x=(0,se.useRef)(!0),c=d.paused||m!==null,h=m===null?d.frame:L.current[m],g=t.missions[u+1]??t.missions.find((U,fe)=>fe<u&&!e.cleared(U.id)),C=(0,se.useRef)(null),w=(0,se.useRef)(null),M=(0,se.useRef)(d);(0,se.useLayoutEffect)(()=>{let U=M.current;M.current=d;let fe=!U.result&&d.result,Ge=U.frame.notice!==d.frame.notice&&d.frame.notice.tone==="miss",Ut=fe?w.current:Ge?C.current:null;Ut&&Ut.getBoundingClientRect().bottom>window.innerHeight-8&&Ut.scrollIntoView({block:"nearest"})},[d]),(0,se.useLayoutEffect)(()=>{if(!e.now())return;let U=L.current,fe=U.at(-1);(!fe||fe.state!==d.frame.state)&&(U.push({...d.frame,moving:s.size>0}),U.length>720&&U.shift());let Ge=S.current;if(S.current=Lr(),x.current){x.current=!1;return}e.saveBio({...d,frame:{...d.frame,moving:s.size>0}},Ge)},[d,e,n]),(0,se.useLayoutEffect)(()=>(a.pause=()=>{!c&&s.size&&(0,Cr.flushSync)(()=>i(U=>({...U,paused:!0})))},a.togglePause=()=>{if(m!==null){r(null);return}i(U=>({...U,paused:!U.paused}))},()=>{a.pause=a.togglePause=()=>{}}));let k=(0,se.useCallback)(U=>{i(fe=>{if(fe.paused)return fe;let Ge=typeof U=="function"?U(fe.frame.state):U;return{...fe,frame:{...fe.frame,state:Ge}}})},[]),A=(U,fe="tip")=>{i(Ge=>({...Ge,frame:{...Ge.frame,notice:{text:U,tone:fe}}})),fe==="miss"&&e.fx("wrong")};function B(U,fe=[]){T.current||(T.current=!0,S.current.won=!d.credited,S.current.found.push(...fe),i(Ge=>({...Ge,result:U,credited:!0,frame:{...Ge.frame,notice:{text:U,tone:"ok"}}})),e.fx(o?"win":"crown"))}function ce(U){r(null),L.current=[],T.current=!1,S.current=Lr(),p(fe=>fe+1),i(yr(U)),e.fx("enter")}function He(){let U=d.seed%99999+1;!d.result&&(d.frame.state!==null||d.marker)?(a.pause(),e.modal("換一個情境？","<p>換情境會從頭開始這一關，這次的記號也會清除。其他關卡和已收集的發現都會保留。</p>",[{id:"back",text:"先不要",theme:"light"},{id:"new",text:"換情境",theme:"yellow"}],fe=>{fe==="new"&&ce(U)})):ce(U)}let q=()=>ce(d.seed),Ce={g:t,m:l,a:l.id.slice(-1),seed:d.seed,mode:o?"free":"quest",paused:c,clocks:s,state:h.state,step:0,setState:k,say:A,win:B,done:!!d.result,retry:q,variant:He,go:e.go,cleared:e.cleared,discover:U=>{o||S.current.found.push(U)}},Ne=!!d.result&&!o,wo=d.marker,Do=h.notice,br=()=>e.go(l.id+(o?"":"/free"));return(0,D.jsxs)(D.Fragment,{children:[(0,D.jsxs)("header",{className:"head",children:[(0,D.jsxs)("button",{className:"level",onClick:e.choose,"aria-label":"選關 · "+l.name,children:[(0,D.jsx)("b",{children:Ne?(0,D.jsx)(at,{size:20}):"0"+(u+1)}),(0,D.jsxs)("h2",{children:[(0,D.jsx)("small",{className:"game-name",children:t.name}),l.name]}),(0,D.jsx)(Jl,{size:19})]}),(0,D.jsxs)("div",{className:"modes",role:"group","aria-label":"遊玩方式",children:[(0,D.jsx)("button",{"aria-pressed":!o,onClick:()=>{o&&br()},children:"挑戰"}),(0,D.jsx)("button",{"aria-pressed":o,onClick:()=>{o||br()},children:"自由探索"})]})]}),o&&(0,D.jsx)("div",{className:"sandbox",children:"自由探索 · 可試各種做法，進度另存，不計通關。"}),(0,D.jsxs)("div",{className:"work",children:[(0,D.jsx)("div",{className:"play-surface",inert:c,children:(0,D.jsx)(ur.Provider,{value:Ce,children:(0,D.jsx)(f,{},n)})}),d.paused&&m===null&&(0,D.jsx)("div",{className:"halt",children:(0,D.jsxs)("button",{className:"game-btn amber",onClick:()=>a.togglePause(),children:[(0,D.jsx)(ga,{size:19}),"繼續這一刻"]})}),m!==null&&(0,D.jsxs)("div",{className:"replay-track",children:[(0,D.jsxs)("span",{children:["回看 ",m+1," / ",L.current.length]}),(0,D.jsx)("input",{"aria-label":"這次的回看進度",min:0,max:L.current.length-1,type:"range",value:m,onChange:U=>r(U.currentTarget.valueAsNumber)}),(0,D.jsx)("button",{className:"game-btn amber",onClick:()=>r(null),children:"回到現在"})]})]}),Do.text&&(0,D.jsxs)("div",{ref:C,role:"status",className:"feedback "+Do.tone,children:[Do.tone==="ok"?(0,D.jsx)(at,{size:21}):(0,D.jsx)(ro,{size:20}),(0,D.jsx)("span",{children:Do.text})]}),d.result&&m===null&&(0,D.jsxs)("div",{ref:w,className:"prize",children:[(0,D.jsx)("b",{children:o?"觀察成功":"任務完成！"}),(0,D.jsxs)("button",{className:"game-btn",onClick:q,children:[(0,D.jsx)(yo,{size:16}),"再試一次"]}),(0,D.jsxs)("button",{className:"game-btn amber",onClick:()=>{o||g?e.go(o?l.id:g.id):e.choose()},children:[o?"去挑戰":g?u===t.missions.length-1?"未完成的關卡":"下一關":"自由選關",(0,D.jsx)(Jl,{size:17})]})]}),(0,D.jsxs)("div",{className:"toolbar",children:[(0,D.jsxs)("button",{className:"tool",disabled:m!==null,onClick:()=>a.togglePause(),children:[d.paused?(0,D.jsx)(ga,{size:16}):(0,D.jsx)(tt,{size:16}),d.paused?"繼續":"暫停遊戲"]}),(0,D.jsxs)("button",{className:"tool",disabled:c,onClick:()=>{i(U=>({...U,marker:{...U.frame,result:U.result,moving:s.size>0}})),e.notice("已記下這一刻"),e.fx("mark")},children:[(0,D.jsx)(co,{size:16}),wo?"更新記號":"留記號"]}),wo&&(0,D.jsxs)("button",{className:"tool",disabled:m!==null,onClick:()=>{let{state:U,notice:fe,result:Ge=""}=wo;T.current=!!Ge,i(Ut=>({...Ut,frame:{state:U,notice:fe},result:Ge,credited:Ut.credited||!!Ut.result,paused:Ex(l.id,wo)})),e.fx("tap")},children:[(0,D.jsx)(vo,{size:16}),"回記號"]}),(0,D.jsxs)("button",{className:"tool","aria-pressed":m!==null,onClick:()=>{if(L.current.length<2){e.notice("再操作一步，就能回看這次的過程");return}r(m===null?L.current.length-1:null)},children:[(0,D.jsx)(ha,{size:16}),m===null?"回看":"回到現在"]}),(0,D.jsxs)("button",{className:"tool",onClick:He,children:[(0,D.jsx)(bo,{size:16}),"換情境"]})]})]})}function tL(e){let{m:a}=Nx(e.slot),t=e.card.attachShadow({mode:"open"}),l=document.createElement("style");l.textContent=Ox+`
`+Ux+`
`+qx;let u=document.createElement("div");t.append(l,u);let o=(0,Hx.createRoot)(u),f={pause(){},togglePause(){}};return lr(e.fx),(0,Cr.flushSync)(()=>o.render((0,D.jsx)(Sr,{ctx:e,children:(0,D.jsx)(aL,{ctx:e,handle:f})}))),{pause:()=>f.pause(),togglePause:()=>f.togglePause(),help(){f.pause(),e.modal(a.name,"<p>"+a.how+'</p><p class="dialog-note">挑戰與自由探索分別存檔。「留記號」可保存當下的畫面和操作，之後能回到記號。「回看」只播放這次進來後的過程。</p>',[{id:"ok",text:"知道了",theme:"yellow"}])},destroy(){o.unmount(),lr()}}}Object.assign(globalThis.Arcade,{bio:{games:id,make:tL,clean:yr}});})();
/*! Bundled license information:

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.js:
  (**
   * @license React
   * react-dom.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

scheduler/cjs/scheduler.production.js:
  (**
   * @license React
   * scheduler.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom-client.production.js:
  (**
   * @license React
   * react-dom-client.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/shared/src/utils.js:
lucide-react/dist/esm/defaultAttributes.js:
lucide-react/dist/esm/Icon.js:
lucide-react/dist/esm/createLucideIcon.js:
lucide-react/dist/esm/icons/arrow-down.js:
lucide-react/dist/esm/icons/arrow-left.js:
lucide-react/dist/esm/icons/arrow-right.js:
lucide-react/dist/esm/icons/arrow-up.js:
lucide-react/dist/esm/icons/camera.js:
lucide-react/dist/esm/icons/check.js:
lucide-react/dist/esm/icons/chevron-right.js:
lucide-react/dist/esm/icons/crosshair.js:
lucide-react/dist/esm/icons/eye.js:
lucide-react/dist/esm/icons/fast-forward.js:
lucide-react/dist/esm/icons/flag.js:
lucide-react/dist/esm/icons/lightbulb.js:
lucide-react/dist/esm/icons/move-up-left.js:
lucide-react/dist/esm/icons/move-up-right.js:
lucide-react/dist/esm/icons/move-up.js:
lucide-react/dist/esm/icons/pause.js:
lucide-react/dist/esm/icons/pencil-line.js:
lucide-react/dist/esm/icons/play.js:
lucide-react/dist/esm/icons/rewind.js:
lucide-react/dist/esm/icons/rotate-ccw.js:
lucide-react/dist/esm/icons/ruler.js:
lucide-react/dist/esm/icons/search.js:
lucide-react/dist/esm/icons/shuffle.js:
lucide-react/dist/esm/icons/step-back.js:
lucide-react/dist/esm/icons/step-forward.js:
lucide-react/dist/esm/icons/undo-2.js:
lucide-react/dist/esm/lucide-react.js:
  (**
   * @license lucide-react v0.468.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/

/*!
react
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

react-dom
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

scheduler
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

lucide-react
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

*/
