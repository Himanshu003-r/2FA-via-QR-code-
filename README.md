### 2FA with QR code
  This backend api handle the multi factor authentication via the QR code where users gets the code and server handles the code for authentication

### Built with Passport.js
   Passport.js helps in serializing and deserializing the users from database 
   
### Working
  * User registers through register route
  * QR is generated with registered user credentials
  * User authenticate via QR code
  * User is verified and logs in

### Thrid party libs
  Passport.js 
  
  Speakeasy

  qrcode

