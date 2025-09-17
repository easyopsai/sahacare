import React from 'react';

const BasicTextApp: React.FC = () => {
  return (
    <div>
      <h1>🏥 SahaCare Basic Test</h1>
      <h2>Can you see this text?</h2>
      <p>This is a basic React component with no styling, no icons, no external libraries.</p>
      <p>If you can see this text, React is working.</p>
      <p>If you cannot see this text, there is a fundamental issue.</p>
      <button onClick={() => alert('Button clicked!')}>
        Click me to test JavaScript
      </button>
      <div>
        <h3>Test List:</h3>
        <ul>
          <li>Item 1</li>
          <li>Item 2</li>
          <li>Item 3</li>
        </ul>
      </div>
    </div>
  );
};

export default BasicTextApp;