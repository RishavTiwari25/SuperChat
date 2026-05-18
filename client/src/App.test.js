import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('react-redux', () => ({
  useSelector: () => ({ loader: false }),
}));

jest.mock('react-router-dom', () => ({
  BrowserRouter: ({ children }) => children,
  Route: ({ element }) => element,
  Routes: ({ children }) => children,
}), { virtual: true });

jest.mock('react-hot-toast', () => ({
  Toaster: () => null,
}));

jest.mock('./pages/signup', () => () => <div>Signup</div>);
jest.mock('./pages/login', () => () => <div>Login</div>);
jest.mock('./pages/home', () => () => <div>Home</div>);
jest.mock('./components/protectedRoute', () => ({ children }) => <>{children}</>);
jest.mock('./components/loader', () => () => null);

test('renders the app shell', () => {
  render(<App />);
  expect(screen.getByText('Home')).toBeInTheDocument();
  expect(screen.getByText('Login')).toBeInTheDocument();
  expect(screen.getByText('Signup')).toBeInTheDocument();
});
