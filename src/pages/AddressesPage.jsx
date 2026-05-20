import React from 'react';
import Navbar from '../components/Navbar';
import CartDrawer from '../components/CartDrawer';
import AddressManager from '../components/AddressManager';

const AddressesPage = () => {
  return (
    <div className="page-container">
      <Navbar />
      <CartDrawer />
      <main className="page-content">
       
        <AddressManager />
      </main>
    </div>
  );
};

export default AddressesPage;
