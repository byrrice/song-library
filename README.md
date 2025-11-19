# Song Library

Take Home Project for COPERA built in Angular

# Running Project

- npm install
- ng serve

## Project Requirements

### The application should display a list of songs. The initial song data can be hard-coded or fetched from a server. If you choose to hard-code the song data, consider structuring your code such that it mimics the way you would retrieve data from a server.


Since I didn't create a backend, we have to mimic the API call from the frontend. 

A real Angular HttpClient call looks like:

```this.http.post('/api/songs', song).pipe().subscribe(...)```

Essentially, the HTTP call emits, then after some delay, it will complete or error. 
Therefore, I replicate the calls like this:

```
return of(null).pipe(
  delay(400),
  map(() => {
     // pretend we got a server response after 400ms
   })
);
```
(null emitted) -> wait 400ms -> run map() -> complete
So of(null) is just a fake starting emission (HTTP Call), the delay is the response time, and the pipe(map) is the server processing. 

### The song list should be filterable by release date and sortable by any attribute of the song. The user should be able to add a new song to the list, delete a song from the list, and edit any song in the list. When the user updates the list, those changes should be reflected on the website. 

Song list is filterable by release date. You can either set the date range or just set one side of the range. It is default sorted by Title ascending, but you can click any header of the columns in the table and it should sort. Clicking it again will make it flip the sort direction. The add song and edit song are actions in/above the table. They will both open up a modal. Upon finishing the requisite fields and clicking the save button, it will rerender the data. Delete will also render a modal asking the user if they are certain they want to delete before deleting upon submit. 

### A message should show on a successful update. Randomly, say 1 out of 5 times, the save should fail, and a corresponding error message should be shown. 

We have a method that executes Math.Random() > .2 whenver an "api call" is made, which essentially fails the call 1 out of 5 times. Whether the call fails or succeeds, there is a snackbar that pops up indicating the success/failure of the call in the top middle of the screen. 

### The initial list of songs should contain 5 records. 
Done. 
### Responsive Design.  
Thank you Material UI and Done.
### Use the color scheme from the www.copera.org website. 
Lovingly ripped straight from copera.org

![alt text](image.png)

### Your solution should include tests when appropriate. 

Tests are run using ng test --code-coverage. I added in some general unit tests and also wrote some general end to end tests where we are replicating a user's flow through the website. I went through the website and did some general functional testing making sure all the requirements are met. 

![alt text](image-2.png)

### Future Improvements

- Add a backend (java or python) and actually call the service. 
- Add in global css styles (right now, importing the default indigo pink Material and overriding styles), probably have to write own styling sheet. (scss)
- Hosting project through github pages. 
- Automate tests. 
- Maybe some nice loading animations. 
- Some small ui changes for QOL changes. 
- Accessibility issues (font size, color, etc).