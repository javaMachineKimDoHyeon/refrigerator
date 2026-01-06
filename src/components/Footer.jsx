import Button from "react-bootstrap/Button";

function Footer({ primaryLabel, btnVariant, onPrimary, toggleBulk, onDeleteSelected, selectedIds }) {
    return (
        <div className="footer">
            <Button variant={btnVariant} className="footerButton" onClick={onPrimary}>{primaryLabel}</Button>
            <Button variant="secondary" className="footerButton" onClick={toggleBulk}>
                {selectedIds ? '選択解除' : '全体選択'}
            </Button>
            <Button variant="danger" className="footerButton" onClick={onDeleteSelected}>さくじょ</Button>
        </div>
    )
}

export default Footer;