import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../AuthContext';
import { useState, useEffect } from 'react';

const EmergencyQR = () => {
  const { currentUser: user } = useAuth();

  if (!user) {
    return <div>Loading...</div>;
  }

  const origin = window.location.origin;

  const publicProfileUrl = `${origin}/public-profile/${user.uid}`;
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="p-8 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <h2 className="mb-4 text-2xl font-bold text-center text-gray-800 dark:text-gray-200">Your Emergency QR Code</h2>
        


        <div className="flex items-center justify-center">
          <QRCodeSVG value={publicProfileUrl} size={256} />
        </div>
        <p className="mt-4 text-center text-gray-600 dark:text-gray-400">
          Scan this QR code to view your public emergency profile.
        </p>
      </div>
    </div>
  );
};

export default EmergencyQR;
