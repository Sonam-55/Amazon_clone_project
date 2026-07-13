import React from 'react'
import { Routes, Route } from 'react-router-dom'
import PageLoader from './PageLoader'

export const routeMap = {
  '/': 'index.html',
  '/cart': 'cart.html',
  '/signup': 'signup.html',
  '/login': 'login.html',
  '/cosmetics': 'cosmetics.html',
  '/electronics': 'electronics.html',
  '/fashion-men': 'fashion-men.html',
  '/fashion-women': 'fashion-women.html',
  '/cars': 'cars.html',
  '/bikes': 'bikes.html',
  '/bedding-decor': 'bedding-decor.html',
  '/appliances': 'appliances.html',
  '/fitness': 'fitness.html',
  '/automotive': 'automotive.html'
}

export default function App(){
  return (
    <Routes>
      {Object.entries(routeMap).map(([path, file])=> (
        <Route key={path} path={path} element={<PageLoader file={`/pages/${file}`} />} />
      ))}
      <Route path="*" element={<PageLoader file={`/pages/index.html`} />} />
    </Routes>
  )
}
