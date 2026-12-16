import EmptyState from '../../components/EmptyState';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';

export default function ProfileScreen() {
  return (
    <ScreenContent>
      <ScreenHeading title="Mijn profiel" />
      <EmptyState
        icon={{ android: 'person', ios: 'person' }}
        description="Hier komen later je accountgegevens en voorkeuren."
      />
    </ScreenContent>
  );
}
