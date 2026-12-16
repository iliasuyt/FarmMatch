import EmptyState from '../../components/EmptyState';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';

export default function MyAnimalsScreen() {
  return (
    <ScreenContent>
      <ScreenHeading category="BEHEER" title="Mijn dieren" />
      <EmptyState
        icon={{ android: 'agriculture', ios: 'house' }}
        title="Je hebt nog geen dieren toegevoegd."
        description="Hier kan je later jouw eigen dieren beheren."
      />
    </ScreenContent>
  );
}
