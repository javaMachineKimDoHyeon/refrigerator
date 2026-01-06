import { useState } from 'react'
import './App.css'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Cart from './pages/Cart'
import Fridge from './pages/fridge'
import 'bootstrap/dist/css/bootstrap.min.css';
import Button from 'react-bootstrap/Button';

function App() {
  

  return (
    <div>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/cart' element = {<Cart />} ></Route>
        <Route path='/fridge' element = {<Fridge />} ></Route>
      </Routes>
    </div>
  )
}

export default App
