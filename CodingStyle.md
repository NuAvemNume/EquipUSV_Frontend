# Frontend Coding Style Guidelines

Versiunea 1.0 · TypeScript / React / Tailwind **CSS**

## 1. General Guidelines

- Codul trebuie să fie lizibil, modular și ușor de întreținut.
- Se respectă principiile Clean Code și **DRY** (Don't Repeat Yourself).
- Componentele trebuie să aibă responsabilități bine definite.
- Se evită duplicarea logicii și a elementelor UI.
- Se utilizează TypeScript pentru tipizarea datelor și reducerea erorilor.

## 2. TypeScript Coding Conventions

- Se utilizează PascalCase pentru componente, interfețe și tipuri: `UserProfile`, `User`.
- Se utilizează camelCase pentru variabile, funcții și constante: `getUserData()`.
- Se preferă `interface` pentru definirea proprietăților componentelor și a obiectelor.
- Se utilizează `type` pentru union types, intersection types și tipuri complexe.
- Se evită utilizarea tipului `any`; se preferă tipuri explicite sau `unknown`.
- Se definesc tipuri pentru props-urile fiecărei componente.

Exemplu:

```
interface UserCardProps {
    username: string;
    email: string;
}

function UserCard({ username, email }: UserCardProps) {
    return (
    <div>
    <h2>{username}</h2>
    <p>{email}</p>
    </div>
    );
}
```

## 3. React Architecture & Components

- Aplicația trebuie organizată în componente reutilizabile.
- Componentele React se scriu folosind Functional Components și Hooks.
- Se respectă regulile Hooks și se evită apelarea acestora condiționat.
- Logica reutilizabilă se extrage în Custom Hooks (`useAuth`, `useFetch`).
- Se separă logica aplicației de prezentarea interfeței.
- Se utilizează `useState`, `useEffect`, `useMemo` și `useCallback` doar atunci când sunt necesare.
- Se evită componentele prea mari și cu responsabilități multiple.

## 4. Tailwind CSS Styling

- Stilizarea componentelor se realizează folosind clase utilitare Tailwind **CSS**.
- Se evită utilizarea **CSS**-ului separat atunci când stilizarea poate fi realizată direct prin Tailwind.
- Se păstrează o ordine consistentă a claselor **CSS**.
- Se utilizează design responsive prin breakpoint-urile Tailwind (`sm:`, `md:`, `lg:`, `xl:`).
- Se menține consistența culorilor, spațierilor, fonturilor și dimensiunilor.
- Clasele reutilizabile pot fi extrase în componente comune.

Exemplu:

```
<button className="rounded-lg bg-blue-**600** px-4 py-2
    text-white transition hover:bg-blue-**700**">
    Submit
</button>
```

## 5. Notifications & Email Service

React Hot Toast:

- Se utilizează `react-hot-toast` pentru afișarea notificărilor.
- Se folosesc notificări distincte pentru succes, eroare și încărcare (`success`, `error`, `loading`).
- Mesajele trebuie să fie scurte și relevante pentru acțiunea utilizatorului.
- Se evită afișarea notificărilor redundante.

EmailJS:

- Se utilizează EmailJS pentru trimiterea email-urilor direct din frontend.
- Configurația serviciului se gestionează prin variabile de mediu.
- Cheile și identificatorii necesari integrării nu trebuie hardcodați în cod.
- Datele introduse de utilizator trebuie validate înainte de trimitere.
- Nu se stochează informații sensibile în frontend.

## 6. Git & GitHub Workflow

- Se utilizează Git pentru version control.
- Branch-ul principal este `main`.
- Funcționalitățile noi se dezvoltă pe branch-uri separate.

Convenție de denumire a branch-urilor:

| Prefix      | Utilizare              |
| ----------- | ---------------------- |
| `feature/`  | Funcționalități noi    |
| `bugfix/`   | Remedierea bug-urilor  |
| `hotfix/`   | Remedieri urgente      |
| `refactor/` | Refactorizarea codului |

Se utilizează convenția Conventional Commits:

``` feat: add user profile component ```

``` fix: resolve responsive navbar issue ```

``` style: improve button styling ```

``` refactor: extract reusable form component ```

``` docs: update frontend documentation ```

- Modificările se integrează în `main` prin Pull Requests.
- Codul trebuie verificat înainte de merge.
- Nu se includ fișiere generate, dependințe sau date sensibile în repository.

Regulă generală: Orice cod nou trebuie să respecte aceste convenții, iar modificările trebuie să păstreze consistența stilului existent în proiect.
