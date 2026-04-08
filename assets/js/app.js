const cl = console.log;
const postForm = document.getElementById('postForm')
const titleControl = document.getElementById('title')
const ContentControl = document.getElementById('content')
const userIdControl = document.getElementById('userId')
const spinner = document.getElementById('spinner');
const updateBtn = document.getElementById('updatebtn');
const addBtn = document.getElementById('Addbtn');

const BASE_URL = `https://crud-88576-default-rtdb.firebaseio.com`

const POSTS_URL = `${BASE_URL}/posts.json`

const postContainer = document.getElementById('postContainer')

let postsArr = []
function objToArr(obj) {
    for (const key in obj) {
        postsArr.push({ ...obj[key], id: key })
    }
}


function togglespineer(flag) {
    if (!!flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}

const createPostCards = arr => {
    let result = ''
    for (let i = arr.length - 1; i >= 0; i--) {
        result += `
         <div class="col-md-4 mb-4" id="${arr[i].id}">
                 <div class="card h-100">
                     <div class="card-header">
                         <h3>${arr[i].title} ${arr[i].id}</h3>
                     </div>
                     <div class="card-body">
                         <p class="m-0">${arr[i].content}</p>
                     </div>
                     <div class="card-footer d-flex justify-content-between">
                         <button onclick="onEdit(this)" class="btn btn-sm bg-primary">Edit</button>
                         <button onclick="onRemove(this)" class="btn btn-sm bg-danger">Remove</button>

                     </div>
                 </div>
             </div>
    
        
         `
        postContainer.innerHTML = result
    }

}

async function makeApicall(api_url, methodName, msgBody = null) {
    togglespineer(true)
    msgBody = msgBody ? JSON.stringify(msgBody) : null
    const config = {
        method: methodName,
        body: msgBody,
        headers: {
            auth: 'JWT Token from LS'
        }
    }

    try {
        let res = await fetch(api_url, config)
        let data = await res.json()

        if (!res.ok) {
            let err = data.error || res.statusText || "something went wrong!!!"
            throw new Error(err)
        }
        return data
    } catch (err) {
        snackbar(err, 'error')
    } finally {
        togglespineer()
    }
}

makeApicall(POSTS_URL, 'GET').then(data => {
    objToArr(data)
    createPostCards(postsArr)
})

async function fetchPosts() {
    try {
        let data = await makeApicall(POSTS_URL, 'GET')
        objToArr(data)
        createPostCards(postsArr)
    } catch (err) {
        snackbar(err, "error")
    }

}

async function onpostSubmit(eve) {
    eve.preventDefault()
    let postObj = {
        title: titleControl.value,
        content: ContentControl.value,
        userId: userIdControl.value
    }
    try {
        let res = await makeApicall(POSTS_URL, 'POST', postObj)
        postForm.reset()
        //res={name:"ID"}
        let col = document.createElement('div');
        col.className = "col-md-4 mb-4"
        col.id = res.name;
        col.innerHTML = `
        <div class="card h-100">
                     <div class="card-header">
                         <h3>${postObj.title} ${res.name}</h3>
                     </div>
                     <div class="card-body">
                         <p class="m-0">${postObj.content}</p>
                     </div>
                     <div class="card-footer d-flex justify-content-between">
                         <button onclick="onEdit(this)" class="btn btn-sm bg-primary">Edit</button>
                         <button onclick="onRemove(this)" class="btn btn-sm bg-danger">Remove</button>

                     </div>
                 </div>
        
        
        `
        postContainer.prepend(col)
    } catch (err) {
        snackbar(err)
    }
}

async function onEdit(ele) {
    let EDIT_ID = ele.closest(".col-md-4").id;
    localStorage.setItem("EDIT_ID", EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}.json`

    try {
        await makeApicall(EDIT_URL, "GET")
            .then(res => {
                titleControl.value = res.title;
                ContentControl.value = res.content;
                userIdControl.value = res.userId;
                addBtn.classList.add('d-none')
                updateBtn.classList.remove('d-none')
            })
    }
    catch (err) {
        snackbar(err)
    }


}
async function onpostUpdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')

    let UPDATED_OBJ = {
        title: titleControl.value,
        content: ContentControl.value,
        userId: userIdControl.value,
        id: UPDATE_ID
    }
    UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}.json`

    try {
        await makeApicall(UPDATE_URL, "PATCH", UPDATED_OBJ)
            .then(res => {
                postForm.reset();
                let col = document.getElementById(UPDATE_ID)
                col.querySelector('.card-header h3').innerText = res.title
                col.querySelector('.card-body p').innerText = res.content
                updateBtn.classList.add('d-none')
                addBtn.classList.remove('d-none')

            })
    }
    catch (err) {
        snackbar(err)
    }

}

async function onRemove(ele) {
    let REMOVE_ID = ele.closest('.col-md-4').id
    try{
        let getConfirm = await Swal.fire({
            title:'are you sure?',
            text:"you won't be able to revert this!",
            icon:'warning?',
            showCancelButton:true,
            confirmButtonColor:'#3085d6',
            cancelButtonColor:'#d33',
            confirmButtonText:'yes, remove it!'

        })
        if(getConfirm.isConfirmed){
            //Remove Api Url
            let REMOVE_URL=`${BASE_URL}/posts/${REMOVE_ID}.json`
            let res=await makeApicall(REMOVE_URL,'DELETE')
            ele.closest('.col-md-4').remove()
        }
    }catch(err){
        snackbar(err)
    }

}






postForm.addEventListener("submit", onpostSubmit)
updateBtn.addEventListener("click", onpostUpdate)