function ItemList({ id, name, qty, selected, onClick, onMinus, onPlus }) {
    return (
        <div
            className={`itemBox ${selected ? 'selected' : ''}`}
            onClick={onClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); }}
        >
            <span className="itemName">{name}</span>
            <div className="itemControls" onClick={(e) => e.stopPropagation()}>
                <button className="listNumBtn" onClick={onMinus}>-</button>
                <input type="text" className="listNumInput" readOnly value={qty} />
                <button className="listNumBtn" onClick={onPlus}>+</button>
            </div>
        </div>
    )
}

export default ItemList;