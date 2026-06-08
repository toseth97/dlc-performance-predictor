# TODO - DLC Performance Predictor (MongoDB + Student Identity)

- [x] Add MongoDB dependency to package.json
- [x] Add MongoDB client helper (src/lib/mongodb.ts)
- [ ] Update src/app/api/predict/route.ts to:
  - [ ] accept name, matric, level
  - [ ] call python prediction with existing feature fields
  - [ ] save prediction document to MongoDB
  - [ ] return prediction + probabilities
- [ ] Update UI in src/app/page.tsx:
  - [ ] add inputs for name, matric, level
  - [ ] include them in /api/predict request
- [ ] Add history endpoint (src/app/api/predictions/route.ts) to fetch saved predictions
- [ ] (Optional) Update UI to display prediction history
- [x] Create .env.local template and ensure code reads it
- [ ] Install deps + run app + test prediction flow

