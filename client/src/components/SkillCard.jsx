import React from 'react';

// 1. ADIM: onDelete prop'unu buraya ekledik
const SkillCard = ({ skill, onDelete }) => {
  return (
    <div style={{ 
      border: '1px solid #ddd', 
      borderRadius: '12px', 
      padding: '20px', 
      width: '280px', 
      backgroundColor: 'white',
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      position: 'relative', // 2. ADIM: Butonun yerini sabitlemek için şart
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      
      {/* 3. ADIM: Çöp Kutusu Butonu */}
      <button 
        onClick={() => onDelete(skill._id)}
        title="Remove from library"
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: '18px',
          padding: '5px',
          borderRadius: '50%',
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => e.target.style.backgroundColor = '#fff0f0'}
        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
      >
        🗑️
      </button>

      <div>
        <h3 style={{ margin: '0 0 10px 0', color: '#007bff', fontSize: '1.2rem', paddingRight: '25px' }}>
          {skill.title}
        </h3>
        <p style={{ fontSize: '14px', color: '#555', lineHeight: '1.4', minHeight: '40px' }}>
          {skill.description}
        </p>
      </div>
      
      <div style={{ borderTop: '1px solid #eee', paddingTop: '12px', marginTop: '15px' }}>
        <span style={{ fontSize: '13px', color: '#666' }}>
          <strong>Instructor:</strong> {skill.owner?.name || 'Academic Member'}
        </span>
      </div>

      <button style={{ 
        width: '100%', 
        marginTop: '15px', 
        padding: '10px', 
        backgroundColor: '#28a745', 
        color: 'white', 
        border: 'none', 
        borderRadius: '5px', 
        cursor: 'pointer',
        fontWeight: 'bold'
      }}>
        View Details
      </button>
    </div>
  );
};

export default SkillCard;