import EmptyState from '../../components/EmptyState';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';

export default function DiscoverScreen() {
  return (
    <ScreenContent>
      <ScreenHeading category="ONTDEK" title="Dieren in jouw regio" />
      <EmptyState
        icon={{ android: 'search', ios: 'magnifyingglass' }}
        description="Hier verschijnen binnenkort dierenprofielen."
      />
    </ScreenContent>
  );
}
