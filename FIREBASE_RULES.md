# Firebase Security Rules

Since I cannot access your Firebase Console directly, you need to update these rules manually to allow the app to save data.

## 1. Firestore Database Rules
Go to **Firebase Console** -> **Firestore Database** -> **Rules** tab, and paste this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users can read and write only their OWN profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Authenticated users can sign up for groups
    match /signups/{signupId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
    }

    // Groups: Public read, Auth write (for admin seeding)
    match /groups/{groupId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## 2. Storage Rules (for Profile Photos)
Go to **Firebase Console** -> **Storage** -> **Rules** tab, and paste this:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Users can upload/read their own profile photo
    match /profile_photos/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

**Don't forget to click "Publish" after pasting!**
