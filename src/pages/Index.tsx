import { VaultProvider, useVault } from '@/contexts/VaultContext';
import { LockScreen } from '@/components/LockScreen';
import { VaultDashboard } from '@/components/VaultDashboard';

function VaultApp() {
  const { isLocked } = useVault();
  
  return isLocked ? <LockScreen /> : <VaultDashboard />;
}

const Index = () => {
  return (
    <VaultProvider>
      <VaultApp />
    </VaultProvider>
  );
};

export default Index;
