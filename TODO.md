# TODO - DB migration to Mongoose

- [x] Step 1: Replace `src/lib/mongodb.ts` native driver with Mongoose connection helper

- [ ] Step 2: Add Mongoose models (Prediction + DatasetRecord)
- [ ] Step 3: Implement `src/lib/migrateDataset.ts` to migrate `data/dataset.csv` into DB if empty
- [ ] Step 4: Update `src/app/api/predict/route.ts` to:
  - [ ] connect via Mongoose
  - [ ] call dataset migration before predicting
  - [ ] insert prediction using Mongoose model
- [ ] Step 5: Update `src/app/api/predictions/route.ts` to return stored predictions (GET)
- [ ] Step 6: Update `src/app/api/dataset-metadata/route.ts` to compute metadata from DB (after migration)
- [ ] Step 7: Validate build + lint

