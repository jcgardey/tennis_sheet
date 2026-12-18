import Common from './en/Common.json';
import Metadata from './en/Metadata.json';
import Navigation from './en/Navigation.json';
import Home from './en/Home.json';
import Booking from './en/Booking.json';
import Notifications from './en/Notifications.json';
import Auth from './en/Auth.json';
import { type I18nNamespace } from '../types';

export const messages = {
  Common,
  Metadata,
  Navigation,
  Home,
  Booking,
  Notifications,
  Auth,
} satisfies { [ns in I18nNamespace]: any };
