[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/010GyyLK)
# Exam #3: "Train"
## Student: s342694 MAISTO ANTONIO 

## React Client Application Routes

- Route `/`: Home page. It displays the available train classes (first, second, economy), with counters for total/occupied/available seats and a read-only seat grid.

- Route `/reservations`: Reservations page for the logged-in user.
Allows the user to:
> See the list of user reservations
> Create a new reservation by selecting class and seats
> Delete existing reservations
> manage 2FA verification (that is mandatory in first class)

- Route `/login`: Login form. 
Pre-filled with sample credentials (alice/pwdalice). 
Supports optional TOTP code for 2FA.

- Route `*`: Redirects to home (`/`). 


## API Server

- POST `/api/sessions`
  - request: `{username / password}`
  - response: user info `{ id, username, requires2fa, twoFactorVerified }`

- GET `/api/sessions/current`
  - response: current logged user info, of `401` if not authenticated

- POST `/api/2fa/verify`
  - request: { token }
  - response: `{ twoFactorVerified: true }` if TOTP is valid.
  Requires an authenticated session.

- GET `/api/classes`
  - response: configuration of train classes (rows, seats per row)

- GET `api/classes/:class/seats`
  - Parameters: `:class` = `first / second / economy`
  - Response: `{ config, occupied }` with the class layout and occupied seats.

- GET `/api/reservations`
  - Response: list of reservations for the logged user.

- POST `/api/reservations`
  - Request: `{ klass, seats }` 
  - Response: `{ id }` of the new reservation.
  - Errors:
    - `403` if 2FA not verified for first class.
    - `409` if seat conflicts occur.

- DELETE `/api/reservations/:id`
  - Deletes the given reservation if owned by the logged user.


## Database Tables

- Table `users` - contains `id` (PK), `username`, `hash` (password hash), `requires_2fa`, `totp_secret`.

- Table `sometreservations` - contains `id` (PK), `user_id` (FK -> users), `class` (first / second / economy), `created_at`.

- Table `reserved_seats` - contains `reservation_id`(FK -> reservations), `class`, `row`, `col`.
  - Primary key `(class,row,col)` ensures seat uniqueness per class.

## Main React Components

- `App` (in `App.jsx`): Home page. Shows class selector, counters of seats, and read-only seat grid.

- `ReservationPage` (in `ReservationPage.jsx`): Main reservation page. Manages list of reservations, creation/deletion, seat selection, and 2FA verification.

- `LoginForm` (in `LoginForm.jsx`): Login form with username, password, and optional TOTP field.

- `SeatGrid` (in `SeatGrid.jsx`): Renders the seat grid with interactive seat states (available, requested, occupied-me, occupied-other, conflict).

- `ClassSelector` (in `ClassSelector.jsx`): Button group to select the train class.

- `CountsBar` (in `CountsBar.jsx`): Displays counters: total, available, occupied by others, occupied by me, requested.

- `ReservationList` (in `ReservationList.jsx`): Shows user reservations with option to create a new one or delete an existing one.  

- `AutoPick` (in `AutoPick.jsx`): Allows automatic random selection of a specified number of available seats.  

- `Toast` (in `Toast.jsx`): Simple notification popup component.  

- `AuthProvider` (in `authContext.jsx`): React context managing authentication state across the app. 


## Screenshot

![Screenshot](./img/screenshot.jpg)

## Users Credentials

- alice, pwdalice -> requires 2FA  
- bob, pwdbob -> doesn't require 2FA  
- carol, pwdcarol -> requires 2FA  
- dave, pwddave -> doesn't require 2FA

For 2FA users, the shared TOTP secred is `LXBSMDTMSP2I5XFXIYRGFVWSFI`

