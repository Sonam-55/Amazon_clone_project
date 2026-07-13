import React, { useEffect, useRef, useState } from 'react'

export default function PageLoader({ file }){
  const containerRef = useRef(null)
  const [error, setError] = useState(null)

  useEffect(()=>{
    let mounted = true
    fetch(file).then(r=>{
      if (!r.ok) throw new Error('Network response was not ok')
      return r.text()
    }).then(html=>{
      if (!mounted) return
      const parser = new DOMParser()
      const doc = parser.parseFromString(html, 'text/html')
      // set document title and body class
      if (doc.title) document.title = doc.title
      document.body.className = doc.body.className || ''
      if (containerRef.current) {
        containerRef.current.innerHTML = doc.body.innerHTML
      }
      // allow the page's JS to attach by calling initCart if present
      if (window.initCart) {
        window.initCart()
      }
      // initialize hero slider for injected pages
      if (window.initHeroSlider) {
        try { window.initHeroSlider() } catch(e){ console.warn('initHeroSlider failed', e) }
      }
      window.scrollTo(0,0)
    }).catch(err=>{
      console.error(err)
      setError(err.message)
    })

    return ()=>{ mounted = false }
  },[file])

  if (error) return <div style={{padding:20}}>Failed to load page: {error}</div>
  return <div ref={containerRef} />
}
