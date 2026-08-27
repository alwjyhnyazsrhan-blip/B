import React, { useState } from 'react';
import { CREW_SHOP_ITEMS, CrewMemberSpec } from '../data';

interface CrewTavernModalProps {
  isOpen: boolean;
  onClose: () => void;
  gold: number;
  setGold: React.Dispatch<React.SetStateAction<number>>;
  gems: number;
  setGems: React.Dispatch<React.SetStateAction<number>>;
  crewServices: Record<string, any>;
  setCrewServices: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  ships: any[];
  setShips?: React.Dispatch<React.SetStateAction<any[]>>;
  currentShipId: string | null;
  buyCrewService: (key: string, name: string, price: number, incrementCount?: number, costType?: 'gold' | 'gems') => void;
  crew?: any[];
  setCrew?: React.Dispatch<React.SetStateAction<any[]>>;
  hireCrew?: (cMember: any) => void;
}

export const CrewTavernModal: React.FC<CrewTavernModalProps> = ({
  isOpen,
  onClose,
  gold,
  gems,
  crewServices,
  setCrewServices,
  ships,
  setShips,
  currentShipId,
  buyCrewService,
  crew,
  setCrew,
  hireCrew,
}) => {
  const [filterCategory, setFilterCategory] = useState<'all' | 'crew' | 'fixers'>('all');

  if (!isOpen) return null;

  const currentShip = ships.find(s => s.id === currentShipId) || ships[0];

  // Filter items based on selected category
  const filteredItems = CREW_SHOP_ITEMS.filter(item => {
    if (filterCategory === 'fixers') {
      return item.id.startsWith('fixer');
    }
    if (filterCategory === 'crew') {
      return !item.id.startsWith('fixer');
    }
    return true;
  });

  const isItemActive = (id: string): boolean => {
    if (id === 'cop' && (crewServices['cop'] || crewServices['police'])) return true;
    if (id === 'police' && (crewServices['cop'] || crewServices['police'])) return true;
    if (id === 'sailor' && (crewServices['sailor'] || crewServices['sailors'])) return true;
    if (id === 'sailors' && (crewServices['sailor'] || crewServices['sailors'])) return true;
    return !!crewServices[id];
  };

  const isAssignedToCurrentShip = (id: string): boolean => {
    if (!currentShip) return isItemActive(id);
    if (Array.isArray(currentShip.assignedCrew) && currentShip.assignedCrew.length > 0) {
      if (id === 'cop' || id === 'police') {
        return currentShip.assignedCrew.includes('cop') || currentShip.assignedCrew.includes('police');
      }
      if (id === 'sailor' || id === 'sailors') {
        return currentShip.assignedCrew.includes('sailor') || currentShip.assignedCrew.includes('sailors');
      }
      return currentShip.assignedCrew.includes(id);
    }
    return isItemActive(id);
  };

  const toggleShipAssignment = (itemId: string) => {
    if (!setShips || !currentShip) return;
    setShips(prevShips =>
      prevShips.map(s => {
        if (s.id === currentShip.id) {
          const currentList = Array.isArray(s.assignedCrew) ? [...s.assignedCrew] : [];
          // If was empty, initialize with all active services first
          if (currentList.length === 0) {
            Object.keys(crewServices).forEach(k => {
              if (crewServices[k]) currentList.push(k);
            });
          }

          const hasIt = currentList.includes(itemId);
          let nextList: string[];
          if (hasIt) {
            nextList = currentList.filter(id => id !== itemId);
          } else {
            nextList = [...currentList, itemId];
          }
          return {
            ...s,
            assignedCrew: nextList,
          };
        }
        return s;
      })
    );
  };

  return (
    <div
      className="tab-overlay"
      style={{
        zIndex: 120,
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '90vh',
        background: 'linear-gradient(180deg, rgba(16, 12, 8, 0.98) 0%, rgba(8, 6, 4, 0.99) 100%)',
        border: '2px solid #ca8a04',
        boxShadow: '0 20px 50px rgba(0,0,0,0.9), 0 0 30px rgba(202, 138, 4, 0.3)',
      }}
    >
      {/* Header */}
      <div className="tab-title" style={{ borderBottom: '2px solid rgba(202, 138, 4, 0.5)', paddingBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '22px' }}>👥</span>
          <div>
            <div style={{ fontSize: '18px', fontWeight: '900', color: '#fef08a', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
              حانة إدارة وتوظيف طواقم الأسطول
            </div>
            <div style={{ fontSize: '11px', color: '#fbbf24', marginTop: '2px' }}>
              وظّف القراصنة والخبراء والمصلحين الأسطوريين لرفع كفاءة وقوة أسطولك البحري
            </div>
          </div>
        </div>
        <button className="close-tab-btn" onClick={onClose}>
          ✕ إغلاق
        </button>
      </div>

      {/* Selected Ship Banner & Stats */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          background: 'linear-gradient(90deg, rgba(202, 138, 4, 0.25) 0%, rgba(120, 53, 15, 0.35) 100%)',
          border: '1px solid #ca8a04',
          borderRadius: '10px',
          padding: '8px 14px',
          margin: '10px 0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🚢</span>
          <span style={{ fontSize: '13px', color: '#fef08a', fontWeight: 'bold' }}>
            السفينة المحددة الحالية: <span style={{ color: '#fff', textDecoration: 'underline' }}>{currentShip?.name || 'الأسطول الرئيسي'}</span>
          </span>
          {currentShip && (
            <span style={{ fontSize: '11px', background: '#059669', color: '#fff', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
              قوة الطاقم: 👤 +{currentShip.crewPower || 0}
            </span>
          )}
        </div>

        {/* Currency balances */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '12.5px', fontWeight: 'bold' }}>
          <span style={{ color: '#facc15', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>🪙</span>
            <span>{gold.toLocaleString()} ذهب</span>
          </span>
          <span style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>💎</span>
            <span>{gems.toLocaleString()} جوهرة</span>
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '14px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          paddingBottom: '8px',
          overflowX: 'auto',
        }}
      >
        <button
          onClick={() => setFilterCategory('all')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: filterCategory === 'all' ? '1.5px solid #facc15' : '1px solid rgba(255,255,255,0.15)',
            background: filterCategory === 'all' ? 'linear-gradient(135deg, #b45309 0%, #78350f 100%)' : 'rgba(30, 24, 18, 0.6)',
            color: filterCategory === 'all' ? '#fef08a' : '#d1d5db',
            fontWeight: 'bold',
            fontSize: '12px',
            cursor: 'pointer',
            boxShadow: filterCategory === 'all' ? '0 0 10px rgba(250, 204, 21, 0.4)' : 'none',
            whiteSpace: 'nowrap',
          }}
        >
          ⚓ جميع الطواقم والمصلحين ({CREW_SHOP_ITEMS.length})
        </button>

        <button
          onClick={() => setFilterCategory('crew')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: filterCategory === 'crew' ? '1.5px solid #facc15' : '1px solid rgba(255,255,255,0.15)',
            background: filterCategory === 'crew' ? 'linear-gradient(135deg, #b45309 0%, #78350f 100%)' : 'rgba(30, 24, 18, 0.6)',
            color: filterCategory === 'crew' ? '#fef08a' : '#d1d5db',
            fontWeight: 'bold',
            fontSize: '12px',
            cursor: 'pointer',
            boxShadow: filterCategory === 'crew' ? '0 0 10px rgba(250, 204, 21, 0.4)' : 'none',
            whiteSpace: 'nowrap',
          }}
        >
          👥 أفراد الطاقم والبحارة (7)
        </button>

        <button
          onClick={() => setFilterCategory('fixers')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: filterCategory === 'fixers' ? '1.5px solid #facc15' : '1px solid rgba(255,255,255,0.15)',
            background: filterCategory === 'fixers' ? 'linear-gradient(135deg, #b45309 0%, #78350f 100%)' : 'rgba(30, 24, 18, 0.6)',
            color: filterCategory === 'fixers' ? '#fef08a' : '#d1d5db',
            fontWeight: 'bold',
            fontSize: '12px',
            cursor: 'pointer',
            boxShadow: filterCategory === 'fixers' ? '0 0 10px rgba(250, 204, 21, 0.4)' : 'none',
            whiteSpace: 'nowrap',
          }}
        >
          🛠️ مصلحو وهياكل السفن (4)
        </button>
      </div>

      {/* Cards Grid */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '20px',
          justifyContent: 'center',
          padding: '10px 4px 40px 4px',
        }}
      >
        {filteredItems.map(item => {
          const active = isItemActive(item.id);

          return (
            <div
              key={item.id}
              style={{
                width: '280px',
                height: '400px',
                minWidth: '280px',
                maxWidth: '280px',
                borderRadius: '16px',
                border: '2px solid rgba(234, 179, 8, 0.75)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.65), 0 0 16px rgba(234, 179, 8, 0.25)',
                position: 'relative',
                overflow: 'hidden',
                background: '#0a1020',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              }}
            >
              {/* Card Background Layer */}
              {item.bgImage ? (
                <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
                  <img
                    src={item.bgImage}
                    alt="خلفية"
                    referrerPolicy="no-referrer"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center',
                      filter: 'brightness(0.92) contrast(1.05)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.05) 50%, rgba(5, 10, 25, 0.4) 100%)',
                    }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'radial-gradient(ellipse at 50% 35%, rgba(37, 99, 235, 0.55) 0%, rgba(17, 43, 105, 0.75) 50%, rgba(10, 22, 52, 0.95) 90%)',
                    zIndex: 1,
                  }}
                />
              )}

              {/* Character Spotlight Aura */}
              <div
                style={{
                  position: 'absolute',
                  top: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '220px',
                  height: '220px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(250, 204, 21, 0.28) 0%, rgba(56, 189, 248, 0.18) 55%, transparent 75%)',
                  zIndex: 2,
                  pointerEvents: 'none',
                }}
              />

              {/* Character Person Cutout Layer */}
              {item.image ? (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '280px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 3,
                    padding: '24px 8px 0px 8px',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    style={{
                      height: '100%',
                      width: '100%',
                      objectFit: 'contain',
                      transform: 'scale(1.12)',
                      transformOrigin: 'bottom center',
                      filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.9)) drop-shadow(0 0 12px rgba(250, 204, 21, 0.45)) contrast(1.08) brightness(1.06)',
                      transition: 'transform 0.3s ease',
                    }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    top: '20px',
                    left: 0,
                    right: 0,
                    height: '240px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '92px',
                    filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.85))',
                    zIndex: 3,
                  }}
                >
                  {item.icon}
                </div>
              )}

              {/* Top Vignette Gradient Overlay */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '60px',
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 100%)',
                  zIndex: 2,
                  pointerEvents: 'none',
                }}
              />

              {/* Top Badges */}
              <div
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  left: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  zIndex: 10,
                }}
              >
                <div
                  style={{
                    background: 'rgba(10, 15, 30, 0.85)',
                    color: '#fde047',
                    border: '1px solid rgba(250, 204, 21, 0.5)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    padding: '3px 8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span>{item.icon}</span>
                  <span>{item.id.startsWith('fixer') ? 'صيانة وإصلاح' : 'طاقم بحري'}</span>
                </div>

                <div
                  style={{
                    background: active 
                      ? 'rgba(22, 163, 74, 0.95)' 
                      : item.costType === 'gold' 
                        ? 'rgba(234, 179, 8, 0.95)' 
                        : 'rgba(56, 189, 248, 0.95)',
                    color: active ? '#ffffff' : item.costType === 'gold' ? '#000000' : '#ffffff',
                    border: active 
                      ? '1px solid #4ade80' 
                      : item.costType === 'gold' 
                        ? '1px solid #fef08a' 
                        : '1px solid #7dd3fc',
                    borderRadius: '8px',
                    fontSize: '11.5px',
                    fontWeight: 'bold',
                    padding: '3px 10px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  {active ? (
                    <span>✔️ نشط ومُعيّن</span>
                  ) : (
                    <>
                      <span>{item.costType === 'gold' ? '🪙' : '💎'}</span>
                      <span>{item.costType === 'gold' ? item.price.toLocaleString() : item.price}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Bottom Semi-Transparent Text & Controls Overlay */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: 'linear-gradient(to top, rgba(6, 10, 22, 0.98) 0%, rgba(6, 10, 22, 0.9) 70%, rgba(6, 10, 22, 0.4) 92%, rgba(6, 10, 22, 0) 100%)',
                  backdropFilter: 'blur(8px)',
                  padding: '14px 14px 12px 14px',
                  borderTop: '1px solid rgba(250, 204, 21, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  textAlign: 'right',
                  direction: 'rtl',
                  zIndex: 10,
                }}
              >
                {/* Title */}
                <div
                  style={{
                    fontSize: '17px',
                    fontWeight: '900',
                    color: '#facc15',
                    marginBottom: '4px',
                    textShadow: '0 2px 4px rgba(0,0,0,0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{item.title}</span>
                  <span style={{ fontSize: '18px' }}>{item.icon}</span>
                </div>

                {/* Description */}
                <div
                  style={{
                    fontSize: '11.5px',
                    color: '#e2e8f0',
                    lineHeight: '1.4',
                    marginBottom: '6px',
                    textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                    minHeight: '32px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {item.desc}
                </div>

                {/* Stars and rarity */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 8px',
                    marginBottom: '8px',
                    background: 'rgba(0, 0, 0, 0.65)',
                    border: '1px solid rgba(234, 179, 8, 0.35)',
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ display: 'flex', gap: '2px', color: '#fbbf24', fontSize: '12px' }}>
                    <span>⭐</span>
                    <span>⭐</span>
                    <span>⭐</span>
                    <span>⭐</span>
                    <span>⭐</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 'bold' }}>
                    <span style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <span>💎</span>
                      <span>نادر</span>
                    </span>
                    <span style={{ color: '#fbbf24' }}>⚓</span>
                  </div>
                </div>

                {/* Action / Hire Button */}
                {active ? (() => {
                  const assignedToThisShip = isAssignedToCurrentShip(item.id);
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '100%' }}>
                      <div
                        style={{
                          width: '100%',
                          background: assignedToThisShip ? 'rgba(22, 163, 74, 0.3)' : 'rgba(100, 116, 139, 0.25)',
                          color: assignedToThisShip ? '#4ade80' : '#cbd5e1',
                          border: assignedToThisShip ? '1px solid #16a34a' : '1px solid #64748b',
                          borderRadius: '6px',
                          padding: '5px 0',
                          fontSize: '11.5px',
                          fontWeight: 'bold',
                          textAlign: 'center',
                          boxShadow: assignedToThisShip ? '0 0 8px rgba(34, 197, 94, 0.2)' : 'none',
                        }}
                      >
                        {assignedToThisShip ? `✔️ متواجد على متن ${currentShip?.name || 'السفينة'}` : '💤 غير متواجد على هذه السفينة'}
                      </div>
                      {currentShip && (
                        <button
                          onClick={() => toggleShipAssignment(item.id)}
                          style={{
                            width: '100%',
                            background: assignedToThisShip
                              ? 'linear-gradient(to bottom, #991b1b, #7f1d1d)'
                              : 'linear-gradient(to bottom, #16a34a, #15803d)',
                            color: '#fff',
                            border: assignedToThisShip ? '1px solid #f87171' : '1px solid #4ade80',
                            borderRadius: '6px',
                            padding: '6px 0',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
                          }}
                        >
                          <span>{assignedToThisShip ? '❌ إزالة من السفينة' : '⚓ تعيين على هذه السفينة'}</span>
                        </button>
                      )}
                    </div>
                  );
                })() : (
                  <button
                    onClick={() => {
                      buyCrewService(item.id, item.title, item.price, 0, item.costType);
                      if (currentShip && setShips) {
                        setShips(prev => prev.map(s => {
                          if (s.id === currentShip.id) {
                            const list = Array.isArray(s.assignedCrew) ? [...s.assignedCrew] : [];
                            if (!list.includes(item.id)) list.push(item.id);
                            return { ...s, assignedCrew: list };
                          }
                          return s;
                        }));
                      }
                    }}
                    style={{
                      width: '100%',
                      background: item.costType === 'gold' 
                        ? 'linear-gradient(to bottom, #f59e0b, #d97706)' 
                        : 'linear-gradient(to bottom, #0284c7, #0369a1)',
                      color: '#fff',
                      border: item.costType === 'gold' ? '1px solid #fde68a' : '1px solid #bae6fd',
                      borderRadius: '8px',
                      padding: '8px 0',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      boxShadow: item.costType === 'gold' 
                        ? '0 4px 12px rgba(245, 158, 11, 0.4)' 
                        : '0 4px 12px rgba(2, 132, 199, 0.4)',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <span>توظيف وإضافة للسفينة</span>
                    <span>{item.costType === 'gold' ? '🪙' : '💎'}</span>
                    <span>{item.costType === 'gold' ? item.price.toLocaleString() : item.price}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CrewTavernModal;
