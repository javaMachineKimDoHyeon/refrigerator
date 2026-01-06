import Button from 'react-bootstrap/Button';

function Header({setItem, item, setMany, many, onAdd}) {
    return (
        <div className="header">
            <form action="">
                <input
                    type="text"
                    className="inputText"
                    name="name"
                    autoFocus
                    required
                    placeholder="ひんめい"
                    autoComplete="off"
                    value={item}
                    onChange={(e) => { setItem(e.target.value) }}
                />
                <button type="button" className="numBtn" onClick={() => { setMany(many - 1) }}>-</button>
                <input
                    type="number"
                    className="inputNumber"
                    name="howMany"
                    value={many}
                    onChange={(e) => setMany(Number(e.target.value))}
                />
                <button type="button" className="numBtn" onClick={() => { setMany(many + 1) }}>+</button>
                <Button variant="light" type="button" onClick={onAdd}>ついか</Button>
            </form>
        </div>
    )
}

export default Header;