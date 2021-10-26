declare global {
  type AppRoutes = {
    Home: undefined;
    Settings: undefined;
  };

  namespace ReactNavigation {
    interface RootParamList extends AppRoutes {}
  }
}

export {};
