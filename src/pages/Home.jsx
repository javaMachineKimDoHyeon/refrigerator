import { useNavigate } from "react-router-dom"

function Home() {
  let navigate = useNavigate()

  return (
    <div className="center">
      <div className="box">
        <h4 style={{textAlign:"center"}}>冷蔵庫の中に何があったっけ</h4>
        <img className="imgButton" src="/cart.png" alt="買い物" height='120' onClick={() => navigate('/cart')} />
        <img className="imgButton" src="/fridge.png" alt="冷蔵庫" height='120' onClick={() => navigate('/fridge')} />
      </div>
    </div>
  )
}

export default Home;