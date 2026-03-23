import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts, Nunito_800ExtraBold } from "@expo-google-fonts/nunito";
import AppNavigator from "./src/navigation/AppNavigator";

// QueryClient is the engine that manages fetching, caching, and re-fetching.
// We create one instance here and share it with the whole app via QueryClientProvider.
const queryClient = new QueryClient();

export default function App() {
  const [fontsLoaded] = useFonts({ Nunito_800ExtraBold });

  if (!fontsLoaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <AppNavigator />
    </QueryClientProvider>
  );
}
