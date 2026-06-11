import { useState } from 'react';
import DailyVersePage from '@/components/DailyVersePage';
import ShareCardGenerator from '@/components/ShareCardGenerator';

export default function Home() {
  const [showShareModal, setShowShareModal] = useState(false);

  const handleShare = () => {
    setShowShareModal(true);
  };

  const handleCloseShare = () => {
    setShowShareModal(false);
  };

  return (
    <>
      <DailyVersePage onShare={handleShare} />
      <ShareCardGenerator isOpen={showShareModal} onClose={handleCloseShare} />
    </>
  );
}