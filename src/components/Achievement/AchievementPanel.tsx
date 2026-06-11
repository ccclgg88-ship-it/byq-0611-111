import Modal from '@/components/shared/Modal';
import { useAppStore } from '@/store/useAppStore';
import AchievementList from './AchievementList';

export default function AchievementPanel() {
  const { achievementPanelOpen, closeAchievementPanel } = useAppStore();

  return (
    <Modal
      isOpen={achievementPanelOpen}
      onClose={closeAchievementPanel}
      title="修行成就"
      className="max-w-lg"
    >
      <AchievementList />
    </Modal>
  );
}
