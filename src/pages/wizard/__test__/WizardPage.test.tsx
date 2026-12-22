import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WizardPage from 'pages/wizard/components/WizardPage';
import { STORAGE_KEYS } from 'pages/wizard/constants';

type User = ReturnType<typeof userEvent.setup>;

const next = (user: User) => user.click(screen.getByRole('button', { name: 'Next' }));

const fillPersonal = async (user: User) => {
  await user.type(screen.getByLabelText('Full name'), 'Asha Menon');
  await user.type(screen.getByLabelText('Email'), 'asha@example.com');
  await user.type(screen.getByLabelText('Phone'), '+91 98765 43210');
};

describe('WizardPage', () => {
  it('blocks Next on an invalid step and shows clear errors', async () => {
    const user = userEvent.setup();
    render(<WizardPage />);

    await next(user);

    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Phone is required')).toBeInTheDocument();
    expect(screen.getByLabelText('Full name')).toHaveFocus();
    expect(screen.getByLabelText('Full name')).toHaveAttribute('aria-invalid', 'true');
  });

  it('enforces the 6-digit postal code for India only, and Back keeps values', async () => {
    const user = userEvent.setup();
    render(<WizardPage />);
    await fillPersonal(user);
    await next(user);

    await user.selectOptions(screen.getByLabelText('Country'), 'IN');
    await user.type(screen.getByLabelText('City'), 'Kochi');
    await user.type(screen.getByLabelText('Postal code'), '1234');
    await next(user);
    expect(screen.getByText('Indian postal codes are exactly 6 digits')).toBeInTheDocument();
    expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Country'), 'GB');
    expect(screen.queryByText('Indian postal codes are exactly 6 digits')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Full name')).toHaveValue('Asha Menon');
  });

  it('restores progress after a refresh and submits from the review step', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<WizardPage />);
    await fillPersonal(user);
    await next(user);
    await user.selectOptions(screen.getByLabelText('Country'), 'IN');
    await user.type(screen.getByLabelText('City'), 'Kochi');
    await user.type(screen.getByLabelText('Postal code'), '682001');
    await next(user);

    unmount(); // simulate a page refresh
    render(<WizardPage />);
    expect(screen.getByText('Step 3 of 4')).toBeInTheDocument();

    await user.click(screen.getByLabelText(/^Pro/));
    await next(user);
    expect(screen.getByText('Add at least one skill')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Skills'), 'React{Enter}');
    await user.click(screen.getByRole('button', { name: 'Add skill' })); // empty input is ignored
    await next(user);

    expect(screen.getByText('Step 4 of 4')).toBeInTheDocument();
    expect(screen.getByText('asha@example.com')).toBeInTheDocument();
    expect(screen.getByText('682001')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit Address' }));
    expect(screen.getByLabelText('City')).toHaveValue('Kochi');
    await next(user);
    await next(user);

    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText('Registration complete', {}, { timeout: 2000 })).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEYS.draft)).toBeNull();
  });
});
