import { useState } from 'react';
import DailyVersePage from '@/components/DailyVersePage';
import ShareCardGenerator from '@/components/ShareCardGenerator';
import AchievementPanel from '@/components/Achievement/AchievementPanel';
import AchievementUnlockToast from '@/components/Achievement/AchievementUnlockToast';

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
      <AchievementPanel />
      <AchievementUnlockToast />
    </>
  );
}