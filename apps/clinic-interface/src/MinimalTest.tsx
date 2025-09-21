import React from 'react';

const MinimalTest: React.FC = () => {
  return React.createElement('div', null,
    React.createElement('h1', null, 'Minimal React Test'),
    React.createElement('p', null, 'If you see this, React is working!')
  );
};

export default MinimalTest;