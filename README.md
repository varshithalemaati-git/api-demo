# Mock Product API

## Tools
VS Code, Live Server, HTML, CSS, JavaScript

## How to run
Open this folder in VS Code, click Go Live and open index.html.

## Files
- practice-data.csv: supplied input
- mock-input.json: JSON equivalent used by the page
- empty.json, invalid.json: synthetic test files
- validation-results.csv and screenshots/: evidence

## Workflow
CSV input -> JSON equivalent -> mock fetch -> check values -> product cards and cart.

## Page states
- Loading: shows "Loading products..." while waiting.
- Empty: shows "No products found."
- Error: shows "Could not load products" with the reason.

## Steps
Started from the Task 2 cart. Replaced CSV loading with a mock fetch for JSON,
added loading, empty and error messages, then tested each case.

## Test addresses
- index.html
- index.html?file=empty.json
- index.html?file=invalid.json
- index.html?mode=error

## Assumptions
Price is 0 or more (currency not given). Stock is a whole number, 0 or more.
Repeated product IDs are flagged and kept.

## Limitations
The API is simulated with a local file and a 1.5 second delay.
The cart empties on refresh.
