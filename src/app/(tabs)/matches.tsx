import EmptyState from '../../components/EmptyState';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';

export default function MatchesScreen() {
  return (
    <ScreenContent>
      <ScreenHeading category="CONTACTEN" title="Jouw matches" />
      <EmptyState
        icon={{ android: 'favorite', ios: 'heart' }}
        title="Je hebt nog geen matches."
        description="Wanneer er een match ontstaat, verschijnt die hier."
      />
    </ScreenContent>
  );
}
