import type {NavigatorScreenParams} from '@react-navigation/native';
import type {AviaStackParamList} from './tabs/flights/types';
import type {HomeStackParamList} from './tabs/home/types';
import type {NewsStackParamList} from './tabs/news/types';
import type {ProfileStackParamList} from './tabs/profile/types';
import type {ToursStackParamList} from './tabs/tours/types';

export type {
  AviaStackParamList,
  FlightPlaceSelection,
  FlightSearchSelection,
  PassengerSelection,
} from './tabs/flights/types';
export type {HomeStackParamList} from './tabs/home/types';
export type {NewsStackParamList} from './tabs/news/types';
export type {ProfileStackParamList} from './tabs/profile/types';
export type {AuthStackParamList} from './tabs/profile/auth/types';
export type {ToursStackParamList} from './tabs/tours/types';

export type MainTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList> | undefined;
  News: NavigatorScreenParams<NewsStackParamList> | undefined;
  Flights: NavigatorScreenParams<AviaStackParamList> | undefined;
  Tours: NavigatorScreenParams<ToursStackParamList> | undefined;
  Profile: NavigatorScreenParams<ProfileStackParamList> | undefined;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
};
