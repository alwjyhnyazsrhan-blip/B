import React from 'react';
import { ShipState } from '../types';
import ShipImage from './ShipImage';
import { SHOP_SHIPS, getHarborImageUrl, GOLD_COIN_ICON, getShipCapacity } from '../data';

interface ShipWarehouseProps {
  shipTowerLevel: number;
  setShipTowerLevel: React.Dispatch<React.SetStateAction<number>>;
  gold: number;
  setGold: React.Dispatch<React.SetStateAction<number>>;
  gems: number;
  setGems: React.Dispatch<React.SetStateAction<number>>;
  ships: ShipState[];
  setShips: React.Dispatch<React.SetStateAction<ShipState[]>>;
  buyShipLevel: (spec: any) => void;
  onClose?: () => void;
}

const getFishEmoji = (fish: string): string => {
  const fishEmojis: Record<string, string> = {
    'سردين': '🐟',
    'أنشوجة': '🐟',
    'رنجة': '🐟',
    'سمك ذوب': '🐠',
    'بلم': '🐟',
    'بوري': '🐟',
    'روبيان': '🦐',
    'سلطعون صغير': '🦀',
    'ماكريل': '🐟',
    'قاروص': '🐟',
    'نهاش': '🐟',
    'تروتة': '🐟',
    'سلمون': '🐟',
    'قد': '🐟',
    'حبار': '🦑',
    'هامور': '🐟',
    'تونة': '🐟',
    'أخطبوط': '🐙',
    'كركند': '🦞',
    'ثعبان بحر': '🐍',
    'موسى': '🐠',
    'كارب': '🐟',
    'أبو سيف': '⚔️',
    'مارلين': '🦈',
    'باراكودا': '🦈',
    'أبو شراع': '⛵',
    'الحوت الأزرق العملاق': '🐋',
    'سمك التنين': '🐉',
    'حبار الأعماق المضغوط': '🦑',
    'قرش الميجالودون': '🦈',
    'أخطبوط الكراكن': '🐙',
    'سمكة الفانوس الكونية': '🏮',
    'الأوركا المدمرة': '🐋',
    'الحوت الأبيض الأسطوري': '🐋',
  };
  return fishEmojis[fish] || '🐟';
};

export default function ShipWarehouse({
  shipTowerLevel,
  setShipTowerLevel,
  gold,
  setGold,
  gems,
  setGems,
  ships,
  setShips,
  buyShipLevel,
  onClose,
}: ShipWarehouseProps) {
  const activeShips = ships.filter((s) => s.exists);

  const upgradeStat = (shipId: string, stat: 'speed' | 'capacity' | 'defense') => {
    const ship = ships.find((s) => s.id === shipId);
    if (!ship) return;

    const currentLvl =
      stat === 'speed'
        ? ship.speedLevel || 1
        : stat === 'capacity'
          ? ship.capacityLevel || 1
          : ship.defenseLevel || 1;

    if (currentLvl >= 10) {
      alert('⚠️ هذا التطوير وصل للحد الأقصى (مستوى 10)!');
      return;
    }

    const cost = currentLvl * 250;
    if (gold < cost) {
      alert(`⚠️ الذهب غير كافٍ! تحتاج إلى ${cost} عملة ذهبية لتطوير هذه الصفة.`);
      return;
    }

    setGold((prev) => prev - cost);
    setShips((prev) =>
      prev.map((s) => {
        if (s.id === shipId) {
          return {
            ...s,
            speedLevel: stat === 'speed' ? currentLvl + 1 : s.speedLevel || 1,
            capacityLevel: stat === 'capacity' ? currentLvl + 1 : s.capacityLevel || 1,
            defenseLevel: stat === 'defense' ? currentLvl + 1 : s.defenseLevel || 1,
          };
        }
        return s;
      })
    );

    alert(`🎉 تم ترقية صفة ${stat === 'speed' ? 'السرعة' : stat === 'capacity' ? 'السعة' : 'الدفاع الفولاذي'} بنجاح!`);
  };

  const upgradeTower = () => {
    const nextLevel = shipTowerLevel + 1;
    if (nextLevel > 32) {
      alert("✨ وصلت لأقصى مستوى لبيت السفن حالياً!");
      return;
    }

    const costGold = shipTowerLevel * 500;
    const costGems = Math.ceil(shipTowerLevel / 2) * 2;

    if (gold < costGold) {
      alert(`⚠️ الذهب غير كافٍ! تحتاج إلى ${costGold} ذهب.`);
      return;
    }
    if (gems < costGems) {
      alert(`⚠️ الجواهر الزرقاء غير كافية! تحتاج إلى ${costGems} جوهرة.`);
      return;
    }

    setGold((prev) => prev - costGold);
    setGems((prev) => prev - costGems);
    setShipTowerLevel((prev) => prev + 1);

    alert(`🏰 تهانينا! تم تطوير بيت السفن إلى مستوى ${nextLevel}! سعة السفن والقدرة الاستيعابية زادت.`);
  };

  const sellShip = (shipId: string) => {
    const ship = ships.find((s) => s.id === shipId);
    if (!ship) return;

    if (ship.level === 0) {
      alert(`⚠️ لا يمكن تفكيك هذا القارب لأنه في المستوى الأدنى بالفعل (مستوى 0)!`);
      return;
    }
    
    const spec = SHOP_SHIPS.find((s) => s.level === ship.level) || SHOP_SHIPS[0];
    const refund = Math.floor(spec.price * 0.5);
    
    if (confirm(`هل أنت متأكد من تفكيك وتنزيل ${ship.name} وإعادتها إلى قارب صياد مبتدئ (مستوى 0) مقابل استرداد 🪙 ${refund.toLocaleString('ar-EG')} ذهب؟`)) {
      setGold((prev) => prev + refund);
      setShips((prev) =>
        prev.map((s) => {
          if (s.id === shipId) {
            return {
              ...s,
              name: 'قارب خشبي متهالك',
              level: 0,
              hook: 25,
              cargo: 2000,
              heart: 200,
              durationStr: '00:30',
              power: 5,
              armor: 5,
              fishTypes: ['سردين', 'أنشوجة'],
              imgEmoji: '🛶',
              speedLevel: 1,
              capacityLevel: 1,
              defenseLevel: 1,
            };
          }
          return s;
        })
      );
      alert(`💵 تم تفكيك وإعادة تعيين السفينة بنجاح إلى المستوى 0، واسترداد 🪙 ${refund.toLocaleString('ar-EG')} ذهب!`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: 'Cairo, sans-serif', padding: '16px' }} dir="rtl">
      
      {/* Top Header Bar if modal mode */}
      {onClose && (
        <div style={{
          background: 'linear-gradient(to bottom, #0f172a, #090e1a)',
          borderBottom: '2px solid rgba(234, 179, 8, 0.4)',
          borderRadius: '12px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #ca8a04, #854d0e)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
              border: '1px solid #fef08a'
            }}>
              ⚓
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '900', color: '#facc15' }}>
                مستودع الأسطول وبيت السفن
              </h2>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                إدارة السفن وتطوير الخصائص وترقية بيت السفن
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              borderRadius: '8px',
              padding: '6px 14px',
              fontWeight: 'bold',
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            إغلاق ✖
          </button>
        </div>
      )}
      
      {/* ----------------- HARBOR / TOWER CARD (REFACTORED) ----------------- */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 12px 28px rgba(0,0,0,0.8)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        position: 'relative',
        border: '1px solid #334155'
      }}>
        {/* Header Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ color: '#facc15', fontSize: '24px', fontWeight: '900', margin: '0', fontFamily: 'Cairo, sans-serif' }}>
              بيت السفن (المستوى {shipTowerLevel})
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: '4px 0 0 0', fontFamily: 'Cairo, sans-serif' }}>
              كلما ارتفع المستوى زادت سعة السفن والقدرة الاستيعابية للميناء.
            </p>
          </div>
          <button
            onClick={upgradeTower}
            disabled={shipTowerLevel >= 32}
            style={{
              background: shipTowerLevel >= 32 ? '#475569' : 'linear-gradient(to bottom, #eab308, #ca8a04)',
              color: '#000',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: '900',
              cursor: shipTowerLevel >= 32 ? 'not-allowed' : 'pointer',
              boxShadow: shipTowerLevel >= 32 ? 'none' : '0 4px 12px rgba(202, 138, 4, 0.4)',
              transition: 'all 0.2s',
              fontFamily: 'Cairo, sans-serif'
            }}
          >
            {shipTowerLevel >= 32 ? 'أقصى مستوى ⭐' : 'ترقية بيت السفن ⚡'}
          </button>
        </div>

        {/* Level Image Display */}
        <div style={{
          width: '100%',
          height: '180px',
          background: 'rgba(0,0,0,0.3)',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          border: '1px solid #1e293b',
          padding: '10px'
        }}>
          <img 
            src={getHarborImageUrl(shipTowerLevel)}
            alt={`مستوى ${shipTowerLevel}`}
            loading="eager"
            decoding="async"
            style={{
              maxHeight: '100%',
              maxWidth: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.5))',
              transition: 'opacity 0.5s ease-in-out',
              willChange: 'transform',
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden'
            }}
          />
        </div>

        {/* Stats and Capacity Info */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '12px',
          background: 'rgba(15, 23, 42, 0.6)',
          borderRadius: '12px',
          padding: '16px',
          border: '1px solid #1e293b'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ color: '#64748b', fontSize: '12px' }}>سعة سفينة هذا المستوى:</span>
            <span style={{ color: '#10b981', fontSize: '18px', fontWeight: 'bold' }}>
              🚢 {getShipCapacity(shipTowerLevel).toLocaleString('ar-EG')}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ color: '#64748b', fontSize: '12px' }}>تكلفة الترقية (ذهب):</span>
            <span style={{ color: '#facc15', fontSize: '18px', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <img src={GOLD_COIN_ICON} alt="ذهب" style={{ width: '22px', height: '22px', objectFit: 'contain' }} />
              {(shipTowerLevel * 500).toLocaleString('ar-EG')}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ color: '#64748b', fontSize: '12px' }}>تكلفة الترقية (جواهر):</span>
            <span style={{ color: '#60a5fa', fontSize: '18px', fontWeight: 'bold' }}>
              💎 {Math.ceil(shipTowerLevel / 2) * 2}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ color: '#64748b', fontSize: '12px' }}>وقت الترقية:</span>
            <span style={{ color: '#38bdf8', fontSize: '18px', fontWeight: 'bold' }}>
              ⏱️ {shipTowerLevel} ساعة
            </span>
          </div>
        </div>
      </div>

      {/* ----------------- ACTIVE SHIPS UPGRADES SECTION ----------------- */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{
          color: '#facc15',
          fontSize: '18px',
          fontWeight: '900',
          borderBottom: '2.5px solid #ca8a04',
          paddingBottom: '8px',
          margin: '12px 0 4px 0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>🚢</span> ترقيات سفن الأسطول النشطة ({activeShips.length}/3)
        </h3>

        {activeShips.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', background: '#120b05', border: '1.5px dashed #3a200e', borderRadius: '16px', color: '#94a3b8', fontSize: '14px' }}>
            ⚠️ لا توجد سفن نشطة في الميناء حالياً! يرجى شراء سفينة من الأسطول بالأسفل.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {activeShips.map((ship) => {
              const speedL = ship.speedLevel || 1;
              const capL = ship.capacityLevel || 1;
              const defL = ship.defenseLevel || 1;
              const spec = SHOP_SHIPS.find((s) => s.level === ship.level) || SHOP_SHIPS[0];

              return (
                <div
                  key={ship.id}
                  style={{
                    background: '#150d06',
                    border: '2px solid #ca8a04',
                    borderRadius: '16px',
                    padding: '18px',
                    boxShadow: '0 12px 28px rgba(0,0,0,0.8)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    position: 'relative'
                  }}
                >
                  {/* Card Title */}
                  <div style={{ borderBottom: '1px solid #3a200e', paddingBottom: '10px' }}>
                    <h4 style={{ color: '#facc15', fontSize: '18px', fontWeight: '900', margin: '0' }}>
                      ⚓ {ship.name}
                    </h4>
                  </div>

                  {/* Horizontal Framed Image Box */}
                  <div style={{
                    background: 'radial-gradient(circle, rgba(30, 58, 138, 0.4) 0%, rgba(15, 23, 42, 0.95) 100%)',
                    border: '1.5px solid #3e2b1d',
                    borderRadius: '12px',
                    padding: '0px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '270px',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <ShipImage level={typeof ship.level === 'number' ? ship.level : 0} width={280} plain={true} fill={true} />
                  </div>

                  {/* Current Level Badge below image */}
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <span style={{
                      background: 'rgba(202, 138, 4, 0.2)',
                      border: '1.5px solid #ca8a04',
                      color: '#facc15',
                      borderRadius: '8px',
                      padding: '4px 16px',
                      fontSize: '13px',
                      fontWeight: 'bold',
                    }}>
                      المستوى الحالي: {ship.level}
                    </span>
                  </div>

                  {/* 📋 Technical Specifications Grid */}
                  <div style={{
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid #3a200e',
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <h5 style={{ color: '#facc15', fontSize: '14px', fontWeight: 'bold', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>📋</span> المواصفات الفنية الحالية وبيانات الهيكل
                    </h5>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '10px'
                    }}>
                      {/* Stat 1: Durability */}
                      <div style={{ background: '#1c1007', border: '1px solid #3a200e', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>🛡️</span>
                        <div>
                          <div style={{ color: '#cbd5e1', fontSize: '11.5px', fontWeight: '500' }}>قوة التحمل</div>
                          <div style={{ color: '#10b981', fontWeight: 'bold', fontSize: '13.5px' }}>
                            {(spec.heart + (defL - 1) * 100).toLocaleString('ar-EG')}{' '}
                            <span style={{ color: '#cbd5e1', fontSize: '10.5px', fontWeight: 'normal' }}>(أساسي: {spec.heart.toLocaleString('ar-EG')})</span>
                          </div>
                        </div>
                      </div>

                      {/* Stat 2: Gold Capacity */}
                      <div style={{ background: '#1c1007', border: '1px solid #3a200e', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>🪙</span>
                        <div>
                          <div style={{ color: '#cbd5e1', fontSize: '11.5px', fontWeight: '500' }}>سعة الذهب</div>
                          <div style={{ color: '#eab308', fontWeight: 'bold', fontSize: '13.5px' }}>
                            {Math.round(spec.cargo * (1 + (capL - 1) * 0.15)).toLocaleString('ar-EG')}{' '}
                            <span style={{ color: '#cbd5e1', fontSize: '10.5px', fontWeight: 'normal' }}>(+{((capL - 1) * 15)}%)</span>
                          </div>
                        </div>
                      </div>

                      {/* Stat 3: Fishing hook volume */}
                      <div style={{ background: '#1c1007', border: '1px solid #3a200e', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>🎣</span>
                        <div>
                          <div style={{ color: '#cbd5e1', fontSize: '11.5px', fontWeight: '500' }}>حجم الصيد</div>
                          <div style={{ color: '#06b6d4', fontWeight: 'bold', fontSize: '13.5px' }}>{spec.hook.toLocaleString('ar-EG')} سمكة</div>
                        </div>
                      </div>

                      {/* Stat 4: Attack Power */}
                      <div style={{ background: '#1c1007', border: '1px solid #3a200e', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>⚔️</span>
                        <div>
                          <div style={{ color: '#cbd5e1', fontSize: '11.5px', fontWeight: '500' }}>قوة تدمير السفن</div>
                          <div style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '13.5px' }}>{(spec.power + (defL - 1) * 4).toLocaleString('ar-EG')}</div>
                        </div>
                      </div>

                      {/* Stat 5: Duration */}
                      <div style={{ background: '#1c1007', border: '1px solid #3a200e', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', gap: '8px', gridColumn: 'span 2' }}>
                        <span style={{ fontSize: '20px' }}>⏱️</span>
                        <div>
                          <div style={{ color: '#cbd5e1', fontSize: '11.5px', fontWeight: '500' }}>زمن رحلة الصيد والعودة للميناء</div>
                          <div style={{ color: '#818cf8', fontWeight: 'bold', fontSize: '13.5px' }}>
                            {spec.durationStr}{' '}
                            {speedL > 1 && <span style={{ color: '#10b981', fontSize: '10px' }}>(تخفيض الوقت: -{((speedL - 1) * 8)}%)</span>}
                          </div>
                        </div>
                      </div>

                      {/* Stat 6: Rare fish catches */}
                      <div style={{ background: '#1c1007', border: '1px solid #3a200e', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'start', gap: '8px', gridColumn: 'span 2' }}>
                        <span style={{ fontSize: '20px' }}>🐟</span>
                        <div>
                          <div style={{ color: '#cbd5e1', fontSize: '11.5px', fontWeight: '500' }}>صيد الكائنات النادرة</div>
                          <div style={{ color: '#34d399', fontWeight: 'bold', fontSize: '12px', marginTop: '2px' }}>{spec.fishTypes.join(' ، ')}</div>
                        </div>
                      </div>
                    </div>
                  </div>



                   {/* Sell Button */}
                  {ship.level > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #3a200e', paddingTop: '10px' }}>
                      <button
                        onClick={() => sellShip(ship.id)}
                        style={{
                          background: '#7f1d1d',
                          border: '1.5px solid #ef4444',
                          color: '#fff',
                          borderRadius: '8px',
                          padding: '6px 16px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          cursor: 'pointer'
                        }}
                      >
                        تفكيك السفينة مقابل 🪙 {Math.floor((SHOP_SHIPS.find((s) => s.level === ship.level)?.price || 0) * 0.5).toLocaleString('ar-EG')} ذهب
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ----------------- IMPERIAL PURCHASE FLEET SECTION (أسطول الشراء) ----------------- */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '2px solid #ca8a04', paddingTop: '24px', marginTop: '12px' }}>
        
        {/* Section Header Description */}
        <div style={{
          background: '#150d06',
          border: '2px solid #ca8a04',
          borderRadius: '16px',
          padding: '16px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.8)'
        }}>
          <h3 style={{ color: '#facc15', fontSize: '18px', fontWeight: '900', margin: '0 0 6px 0' }}>
            🛒 أسطول الشراء
          </h3>
          <p style={{ color: '#f1f5f9', fontSize: '12.5px', margin: '0 0 14px 0', lineHeight: '1.6' }}>
            يظهر حسب مستوى السحر والطلب مع تقدم اللعبة الكبرى وتحصيل فخامة وخيالية لكل سفينة.
          </p>

          {/* Badges Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{
              background: '#2e1c0c',
              border: '1.5px solid #ca8a04',
              color: '#facc15',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              مخزن السفن ({activeShips.length}/3)
            </div>
            <div style={{
              background: '#042f1a',
              border: '1.5px solid #10b981',
              color: '#34d399',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              النشطة: {activeShips.length} / 3
            </div>
            <div style={{
              background: '#1e293b',
              border: '1.5px solid #475569',
              color: '#ffffff',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              السعة: {activeShips.reduce((acc, s) => acc + s.cargo, 0).toLocaleString('ar-EG')} / 380,000
            </div>
          </div>
        </div>

        {/* Purchase Cards List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {SHOP_SHIPS.filter(spec => spec.level < 33).map((spec) => {
            const isSubmarineCard = spec.level === 32;
            const ownedSubmarine = isSubmarineCard 
              ? ships.find((s) => s.exists && s.level !== undefined && s.level >= 32 && s.level <= 35)
              : null;

            const currentLevel = ownedSubmarine ? (ownedSubmarine.level || 32) : spec.level;
            const currentSpec = isSubmarineCard && ownedSubmarine
              ? (SHOP_SHIPS.find((s) => s.level === currentLevel) || spec)
              : spec;

            const isLocked = shipTowerLevel < spec.level;
            const ownedCount = isSubmarineCard
              ? (ownedSubmarine ? 1 : 0)
              : ships.filter((s) => s.exists && s.level === spec.level).length;
            const isOwned = ownedCount > 0;

            const handleUpgradeSubmarineDirectly = () => {
              if (!ownedSubmarine) return;
              const nextLevel = currentLevel + 1;
              const nextSpec = SHOP_SHIPS.find(s => s.level === nextLevel);
              if (!nextSpec) return;

              if (gold < nextSpec.price) {
                alert(`⚠️ الذهب غير كافٍ! تحتاج إلى 🪙 ${nextSpec.price.toLocaleString('ar-EG')} ذهب للترقية.`);
                return;
              }

              setGold(prev => prev - nextSpec.price);
              setShips(prev => prev.map(s => {
                if (s.id === ownedSubmarine.id) {
                  return {
                    ...s,
                    name: nextSpec.name,
                    level: nextSpec.level,
                    hook: nextSpec.hook,
                    cargo: nextSpec.cargo,
                    heart: nextSpec.heart,
                    durationStr: nextSpec.durationStr,
                    power: nextSpec.power,
                    armor: nextSpec.armor,
                    fishTypes: nextSpec.fishTypes,
                    imgEmoji: nextSpec.emoji,
                    exists: true,
                  };
                }
                return s;
              }));

              alert(`🎉 تهانينا! تم ترقية غواصتك الأسطورية بنجاح إلى مستوى ${nextLevel - 31} (${nextSpec.name})!`);
            };

            const nextLevelForUpgrade = currentLevel + 1;
            const nextSpecForUpgrade = SHOP_SHIPS.find(s => s.level === nextLevelForUpgrade);

            return (
              <div
                key={spec.level}
                style={{
                  background: isSubmarineCard ? 'linear-gradient(to bottom, #111827, #1e1b4b)' : '#120a05',
                  border: isSubmarineCard ? '3px solid #818cf8' : '2px solid #2d1a0e',
                  borderRadius: '16px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.8)',
                  position: 'relative'
                }}
              >
                {/* Card Top Bar (Owned tag / Lvl Tag + Action Button) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #2d1a0e', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                    {isOwned && (
                      <span style={{
                        background: '#15803d',
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        padding: '2px 8px',
                        borderRadius: '4px'
                      }}>
                        {isSubmarineCard ? `مملوكة (مستوى ${currentLevel - 31})` : 'مملوكة'}
                      </span>
                    )}
                    <span style={{
                      color: '#38bdf8',
                      fontWeight: '900',
                      fontSize: '13px',
                      background: 'rgba(56, 189, 248, 0.1)',
                      border: '1px solid #38bdf8',
                      borderRadius: '6px',
                      padding: '2px 8px'
                    }}>
                      Lvl {currentLevel}
                    </span>
                  </div>

                  {isLocked ? (
                    <button
                      disabled
                      style={{
                        background: '#241a12',
                        color: '#a1a1aa',
                        border: '1px solid #3e2b1d',
                        borderRadius: '10px',
                        padding: '8px 18px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'not-allowed',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      🔒 يتطلب ليفل {spec.level}
                    </button>
                  ) : isOwned ? (
                    isSubmarineCard ? (
                      nextSpecForUpgrade ? (
                        <button
                          onClick={handleUpgradeSubmarineDirectly}
                          style={{
                            background: 'linear-gradient(to bottom, #10b981, #059669)',
                            color: '#fff',
                            border: '2px solid #34d399',
                            borderRadius: '12px',
                            padding: '10px 20px',
                            fontSize: '13px',
                            fontWeight: '900',
                            cursor: 'pointer',
                            boxShadow: '0 0 15px rgba(16, 185, 129, 0.6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            animation: 'pulse 2s infinite'
                          }}
                        >
                          <span style={{ fontSize: '18px' }}>⚡</span>
                          ترقية لـ ليفل {nextLevelForUpgrade - 31} بـ {nextSpecForUpgrade.price.toLocaleString('ar-EG')} 🪙
                        </button>
                      ) : (
                        <button
                          disabled
                          style={{
                            background: 'rgba(16, 185, 129, 0.2)',
                            color: '#34d399',
                            border: '1px solid #10b981',
                            borderRadius: '12px',
                            padding: '10px 20px',
                            fontSize: '13px',
                            fontWeight: '900',
                            cursor: 'not-allowed',
                            width: '100%',
                            textAlign: 'center'
                          }}
                        >
                          ⭐ أقصى مستوى (4)
                        </button>
                      )
                    ) : (
                      <button
                        style={{
                          background: 'linear-gradient(to bottom, #ea580c, #c2410c)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '10px',
                          padding: '8px 18px',
                          fontSize: '12px',
                          fontWeight: '900',
                          cursor: 'pointer',
                          boxShadow: '0 4px 12px rgba(234, 88, 12, 0.4)'
                        }}
                      >
                        متجر التعديل...
                      </button>
                    )
                  ) : (
                    <button
                      onClick={() => buyShipLevel(spec)}
                      style={{
                        background: 'linear-gradient(to bottom, #0284c7, #0369a1)',
                        color: '#fff',
                        border: '1.5px solid #38bdf8',
                        borderRadius: '10px',
                        padding: '8px 18px',
                        fontSize: '12px',
                        fontWeight: '900',
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(2, 132, 199, 0.4)'
                      }}
                    >
                      شراء بـ {spec.price.toLocaleString('ar-EG')} 🪙
                    </button>
                  )}
                </div>

                {/* Centered Ship Image box with deep-sea spotlight gradient */}
                <div style={{
                  background: 'radial-gradient(circle, rgba(30, 58, 138, 0.45) 0%, rgba(15, 23, 42, 0.95) 100%)',
                  border: '1.5px solid #2d1a0e',
                  borderRadius: '12px',
                  padding: '0px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '250px',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <ShipImage level={currentLevel} width={260} plain={true} fill={true} />
                </div>

                {/* Ship Name & Subtitle description */}
                <div style={{ textAlign: 'center' }}>
                  <h4 style={{ color: '#facc15', margin: '0 0 4px 0', fontSize: '18px', fontWeight: '900' }}>
                    {isSubmarineCard && ownedSubmarine
                      ? `غواصة الأعماق الأسطورية (مستوى ${currentLevel - 31} 🤿)`
                      : currentSpec.name
                    }
                  </h4>
                  <p style={{ color: '#f1f5f9', margin: '0', fontSize: '12.5px', lineHeight: '1.5' }}>
                    {currentSpec.subName}
                  </p>
                </div>

                {/* Four-Column Stats Row with vertical dividers (⏱️ Clock, ⚔️ Sword, 📦 Box, ⚓ Anchor) */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  background: '#090502',
                  border: '1px solid #2d1a0e',
                  borderRadius: '12px',
                  padding: '12px 4px',
                  marginTop: '6px'
                }}>
                  {/* Col 1: Duration/Speed */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
                    <span style={{ fontSize: '18px', marginBottom: '4px' }}>⏱️</span>
                    <span style={{ fontSize: '12px', color: '#fff', fontWeight: 'bold' }}>{currentSpec.durationStr}</span>
                  </div>

                  {/* Col 2: Power */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
                    <span style={{ fontSize: '18px', marginBottom: '4px' }}>⚔️</span>
                    <span style={{ fontSize: '12px', color: '#fff', fontWeight: 'bold' }}>{currentSpec.power.toLocaleString('ar-EG')}</span>
                  </div>

                  {/* Col 3: Cargo */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
                    <span style={{ fontSize: '18px', marginBottom: '4px' }}>📦</span>
                    <span style={{ fontSize: '12px', color: '#fff', fontWeight: 'bold' }}>{currentSpec.cargo.toLocaleString('ar-EG')}</span>
                  </div>

                  {/* Col 4: Hook/Crew */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '18px', marginBottom: '4px' }}>⚓</span>
                    <span style={{ fontSize: '12px', color: '#fff', fontWeight: 'bold' }}>{currentSpec.hook.toLocaleString('ar-EG')}</span>
                  </div>
                </div>

                {/* Centered Label text underneath stats */}
                <div style={{
                  textAlign: 'center',
                  fontSize: '13px',
                  color: '#ffffff',
                  marginTop: '10px',
                  direction: 'rtl',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  flexWrap: 'wrap'
                }}>
                  {currentSpec.fishTypes && currentSpec.fishTypes.map((fish: string, idx: number) => {
                    const emoji = getFishEmoji(fish);
                    return (
                      <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#ffffff' }}>
                        <span style={{ fontSize: '14px' }}>{emoji}</span>
                        <span>{fish}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
