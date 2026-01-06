// Fridge.jsx
import { useNavigate } from "react-router-dom"
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Title from "../components/Title";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ItemList from "../components/ItemList";

function Fridge() {
    const navigate = useNavigate();

    // 입력폼(지금은 사용 안 하지만 유지)
    const [item, setItem] = useState("");
    const [many, setMany] = useState(1);

    // 목록/선택 상태
    const [items, setItems] = useState([]);
    const [selectedIds, setSelectedIds] = useState(new Set());

    // 목록 조회 (location = 'fridge')
    const fetchList = useCallback(async () => {
        const res = await axios.get('/api/items', { params: { location: 'fridge' } });
        const rows = (res.data.items || []).map(r => ({
            id: r.ID ?? r.id,
            name: r.NAME ?? r.name,
            qty: r.QTY ?? r.qty,
            location: r.LOCATION ?? r.location
        }));
        setItems(rows);
    }, []);

    useEffect(() => { fetchList(); }, [fetchList]);

    // 냉장고에서 추가
    const onAdd = async () => {
        const name = (item || '').trim();
        const qty = Number(many);

        if (!name) return alert('製品名を入力してくださ。');
        if (!Number.isInteger(qty) || qty < 0) return alert('1以上の数字を入力してください。');

        try {
            await axios.post('/api/items', { name, qty, location: 'fridge' }); // ← 냉장고!
            await fetchList();   // 성공 후 목록 새로고침
            setItem('');
            setMany(1);
        } catch (e) {
            console.error(e);
            alert('追加に失敗しました。');
        }
    };

    // 수량 ±1 (낙관적 업데이트)
    const changeQty = async (id, currentQty, delta) => {
        const next = Math.max(0, (currentQty ?? 0) + delta);
        setItems(prev => prev.map(it => it.id === id ? ({ ...it, qty: next }) : it));
        try {
            await axios.patch(`/api/items/${id}`, { qty: next });
        } catch (e) {
            // 실패 시 원복
            setItems(prev => prev.map(it => it.id === id ? ({ ...it, qty: currentQty }) : it));
            alert('数量変更に失敗しました。');
        }
    };

    // 선택 토글
    const toggleSelect = (id) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    // 일괄선택 토글
    const toggleBulk = () => {
        setSelectedIds(prev => {
            const allIds = items.map(i => i.id);
            const isAll = prev.size === allIds.length && allIds.every(id => prev.has(id));
            return isAll ? new Set() : new Set(allIds);
        });
    };

    // 선택이 목록에서 사라졌을 때 정리
    useEffect(() => {
        setSelectedIds(prev => {
            const valid = new Set(items.map(i => i.id));
            const next = new Set();
            prev.forEach(id => { if (valid.has(id)) next.add(id); });
            return next;
        });
    }, [items]);

    // 삭제
    const onDeleteSelected = async () => {
        const ids = Array.from(selectedIds);
        if (ids.length === 0) return alert('択されてる項目がございません。');
        if (!confirm(`選択された ${ids.length}個の項目を削除しますが？`)) return;

        const idSet = new Set(ids);
        const backup = items;
        setItems(prev => prev.filter(it => !idSet.has(it.id)));
        setSelectedIds(new Set());

        try {
            await axios.post('/api/actions/bulk-delete', { ids });
        } catch (e) {
            alert('削除に失敗しました。');
            await fetchList(); // 원복
        }
    };

    // 장바구니로 이동 (location='cart')
    const onMoveToCart = async () => {
        const ids = Array.from(selectedIds);
        if (ids.length === 0) return alert('選択されてる項目がございません。');
        if (!confirm(`選択された ${ids.length}個の項目を買い物リストに入れますが？`)) return;

        try {
            await axios.post('/api/actions/move', { ids, to: 'cart' });
            setSelectedIds(new Set());
            await fetchList();
            navigate('/cart')
        } catch (e) {
            alert('エラーが発生しました。');
        }
    };

    return (
        <div>
            <div className="center">
                <div className="box2">
                    <Title
                        title="冷蔵庫"
                        icon="/cart.png"
                        rightPath="/cart"
                    />

                    <Header
                        setItem={setItem}
                        item={item}
                        setMany={setMany}
                        many={many}
                        onAdd={onAdd}
                    />

                    <div className="itemBoxList">
                        {items.map((i, idx) => (
                            <ItemList
                                key={i.id ?? `${i.name}-${i.qty}-${idx}`}
                                id={i.id}
                                name={i.name}
                                qty={i.qty}
                                selected={selectedIds.has(i.id)}
                                onClick={() => toggleSelect(i.id)}
                                onMinus={() => changeQty(i.id, i.qty, -1)}
                                onPlus={() => changeQty(i.id, i.qty, +1)}
                            />
                        ))}
                    </div>
                    <Footer
                        primaryLabel="かいもの"
                        btnVariant = "success"
                        onPrimary={onMoveToCart}
                        toggleBulk={toggleBulk}
                        selectedIds={selectedIds.size === items.length && items.length > 0}
                        onDeleteSelected={onDeleteSelected}
                    />
                </div>
            </div>
        </div>
    )
}

export default Fridge;
