import { useNavigate } from "react-router-dom";

function Title({ title, icon, rightPath }) {
    let navigate = useNavigate();

    return (
        <div className="title">
            <img className="imgBtn" src="/back.png" alt="left" onClick={() => navigate('/')} />
            <h2>{title}</h2>
            <img className="imgBtn" src={icon} alt="right" style={{ marginRight: 10 }} onClick={() => navigate(rightPath)} />
        </div>
    )
}

export default Title;