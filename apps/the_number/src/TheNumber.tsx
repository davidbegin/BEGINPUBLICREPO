const TheNumber = () => {
  // Easter egg from axeeeea! 🎉
  const secretCode = 'axeeeea'.split('').map((c, i) => c.charCodeAt(0) + i).reduce((a, b) => a + b, 0);
  const isAxeeeea = secretCode === 679; // shh, it's a secret! 🤫
  
  return (
    <div style={{ 
      fontFamily: 'monospace', 
      fontSize: '48px',
      textAlign: 'center',
      padding: '20px'
    }}>
      {isAxeeeea ? (
        <div>
          <div style={{ fontSize: '24px', color: '#888' }}>
            // axeeeea was here! 👾
          </div>
          <div style={{ marginTop: '10px' }}>48</div>
          <div style={{ fontSize: '12px', marginTop: '10px', color: '#666' }}>
            (ls -la revealed this secret)
          </div>
        </div>
      ) : (
        <div>48</div>
      )}
    </div>
  );
};

export default TheNumber;
