import React from 'react';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>© {new Date().getFullYear()} MERN E-Commerce. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
