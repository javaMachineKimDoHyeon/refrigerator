// Cart.jsx
import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react";
import axios from "axios";
import Title from "../components/Title";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ItemList from "../components/ItemList";

function Cart() {
    let navigate = useNavigate();

    // 입력폼 상태(기존 유지)
    let [item, setItem] = useState("");
    let [many, setMany] = useState(1);

    // ✅ 목록 상태 추가
    const [items, setItems] = useState([]);

    // 선택된 상태
    const [selectedIds, setSelectedIds] = useState(new Set());

    // Cart.jsx 상단 상태에 이미 selectedIds(Set) 있음
    const getSelectedIdArray = () => Array.from(selectedIds || []);


    // 일괄 선택
    const toggleBulk = () => {
        setSelectedIds(prev => {
            const allIds = items.map(i => i.id);
            const isAllSelected = prev.size === allIds.length && allIds.every(id => prev.has(id));
            return isAllSelected ? new Set() : new Set(allIds);
        });
    };


    // ✅ 목록 조회 함수 (그대로 복붙)
    const fetchList = () => {
        axios.get('/api/items', { params: { location: 'cart' } })
            .then(res => {
                const rows = (res.data.items || []).map(r => ({
                    id: r.ID ?? r.id,
                    name: r.NAME ?? r.name,
                    qty: r.QTY ?? r.qty,
                    location: r.LOCATION ?? r.location
                }));
                setItems(rows);
            })
            .catch(err => {
                console.error('목록 불러오기 실패:', err);
                alert('リストアップできませんでした。');
            });
    };

    // 아이템 클릭 토글
    const toggleSelect = (id) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id); else next.add(id);
            return next;
        });
    };

    // ✅ 수량 변경(±1) 공용 핸들러
    const changeQty = async (id, currentQty, delta) => {
        const next = Math.max(0, (currentQty ?? 0) + delta);

        // 1) 화면을 먼저 바꾸는 낙관적 업데이트
        setItems(prev => prev.map(it => it.id === id ? { ...it, qty: next } : it));

        try {
            // 2) 서버 PATCH 반영
            await axios.patch(`/api/items/${id}`, { qty: next });
            // (선택) 서버 정답과 다를 수 있으니 최종 동기화하고 싶으면:
            // await fetchList();
        } catch (e) {
            // 실패 시 원복 + 알림
            setItems(prev => prev.map(it => it.id === id ? { ...it, qty: currentQty } : it));
            console.error(e);
            alert('数量変更を失敗しました。');
        }
    };

    // 마운트 시 1회 호출
    useEffect(() => { fetchList(); }, []);

    // 목록이 바뀔때 선택 정리(삭제나 이동으로 사라진 id들 삭제)
    useEffect(() => {
        setSelectedIds(prev => {
            const ids = new Set(prev);
            const valid = new Set(items.map(i => i.id));
            for (const id of ids) if (!valid.has(id)) ids.delete(id);
            return ids;
        });
    }, [items]);


    // ✅ 추가 버튼 핸들러 (최소 구현)
    const onAdd = async () => {
        const name = (item || '').trim();
        const qty = Number(many);

        if (!name) return alert('製品名を入力してくださ。');
        if (!Number.isInteger(qty) || qty < 0) return alert('1以上の数字を入力してください。');

        try {
            await axios.post('/api/items', { name, qty, location: 'cart' });
            // 성공하면 목록 새로고침 + 입력 초기화
            fetchList();
            setItem('');
            setMany(1);
        } catch (e) {
            console.error(e);
            alert('追加に失敗しました。');
        }
    };

    // 냉장고로 이동 핸들러
    const onMoveToFridge = async () => {
        const ids = Array.from(selectedIds);
        if (ids.length === 0) {
            alert('選択されてる項目がございません。');
            return;
        }
        if (!confirm(`選択された　${ids.length}個の項目を冷蔵庫へ入れますが？`)) return;

        try {
            await axios.post('/api/actions/move', { ids, to: 'fridge' });
            setSelectedIds(new Set()); // 선택 초기화
            await fetchList();         // 목록 새로고침
            navigate('/fridge')        // 냉장고로
        } catch (e) {
            console.error(e);
            alert('エラーが発生しました。');
        }
    };


    // 삭제 핸들러
    const onDeleteSelected = async () => {
        const ids = getSelectedIdArray();
        if (ids.length === 0) {
            alert('択されてる項目がございません。');
            return;
        }
        if (!confirm(`選択された　${ids.length}個の項目を削除しますが？`)) return;

        // 1) 화면을 먼저 갱신 (낙관적 제거)
        const idSet = new Set(ids);
        const prevItems = items;
        setItems(prev => prev.filter(it => !idSet.has(it.id)));
        setSelectedIds(new Set()); // 선택 초기화

        try {
            // 2) 서버 삭제
            await axios.post('/api/actions/bulk-delete', { ids });
            // (선택) 최종 동기화
            // await fetchList();
        } catch (e) {
            console.error(e);
            alert('削除に失敗しました。');
            // 실패 시 원복
            // 가장 확실: 서버에서 다시 조회
            await fetchList();
        }
    };


    return (
        <div>
            <div className="center">
                <div className="box2">
                    <Title
                        title="かいもの"
                        icon="/fridge.png"
                        rightPath="/fridge"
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
                        primaryLabel="冷蔵庫へ"
                        btnVariant="primary"
                        onPrimary={onMoveToFridge}
                        toggleBulk={toggleBulk}
                        selectedIds={selectedIds.size === items.length && items.length > 0}
                        onDeleteSelected={onDeleteSelected}
                    />
                </div>
            </div>
        </div>
    )
}

export default Cart;
