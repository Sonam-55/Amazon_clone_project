import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { routeMap } from './App'

function basenameFromHref(href){
  if (!href) return ''
  // ignore absolute external links
  try{
    const url = new URL(href, window.location.origin)
    if (url.origin !== window.location.origin) return null
    const path = url.pathname
    return path.split('/').pop()
  }catch(e){
    // href might be relative like 'cart.html' or './cart.html'
    const parts = href.split('/').filter(Boolean)
    return parts.length? parts[parts.length-1] : ''
  }
}

export default function LinkInterceptor(){
  const navigate = useNavigate()

  useEffect(()=>{
    // build reverse map: file -> route
    const reverse = {}
    Object.entries(routeMap).forEach(([route,file])=>{ reverse[file] = route })

    function onClick(e){
      const a = e.target.closest && e.target.closest('a')
      if (!a) return
      const hrefAttr = a.getAttribute('href')
      if (!hrefAttr) return
      // ignore anchors, mailto, tel, js
      if (hrefAttr.startsWith('#') || hrefAttr.startsWith('mailto:') || hrefAttr.startsWith('tel:') || hrefAttr.startsWith('javascript:')) return
      // ignore external links
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(hrefAttr)) return

      const base = basenameFromHref(hrefAttr)
      if (!base) return
      // match filename like 'cart.html'
      const file = base
      const targetRoute = reverse[file]
      if (targetRoute) {
        e.preventDefault()
        navigate(targetRoute)
      } else {
        // also handle direct paths like '/cart' or 'cart'
        const maybe = file.replace(/\.html$/, '')
        if (maybe === 'index'){
          e.preventDefault(); navigate('/')
        } else if (routeMap['/'+maybe]){
          e.preventDefault(); navigate('/'+maybe)
        }
      }
    }

    document.addEventListener('click', onClick)
    return ()=> document.removeEventListener('click', onClick)
  },[navigate])

  return null
}
