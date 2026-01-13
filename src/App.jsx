import { useState } from 'react'
import axios from "axios"
import "./assets/style.css";

const API_BASE = import.meta.env.VITE_API_BASE || 'https://ec-course-api.hexschool.io/v2';
const API_PATH = import.meta.env.VITE_API_PATH || 'atien_week2';


function App() {
  const [count, setCount] = useState(0)
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [isAuth, setIsAuth] = useState(false);
  const [products, setProducts] = useState([]);
  const [tempProduct, setTempProduct] = useState(null);


  //表單輸入處理
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData, // 保留原有屬性
      [name]: value, // 更新特定屬性
    }));
  };

  const onSubmit = async (e) =>{
    e.preventDefault();
    try{
      const response = await axios.post(`${API_BASE}/admin/signin`, formData)
      //登入成功後的處理
      const { token, expired } = response.data;
      document.cookie = `hexToken=${token}; expires=${new Date(expired)};`;

      // 設定 Axios 全域 Header (後續請求就不用重複寫)
      axios.defaults.headers.common.Authorization = token;

      getProducts();
      setIsAuth(true);
      alert("登入成功");
    } catch(error){
      setIsAuth(false)
      console.log(error.response?.data);
      alert(error.response?.data?.message+"，請檢查帳號密碼");
    }
  }
  //檢查登入狀態
  const checkLogin = async() =>{
    try{
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("hexToken="))
        ?.split("=")[1];

      console.log("目前 Token：", token);
      if (token) {
        axios.defaults.headers.common.Authorization = token;

        // 驗證 Token 是否有效
        const response = await axios.post(`${API_BASE}/api/user/check`);
        console.log("Token 驗證結果：", response.data);
      }
    }catch(error){
      setIsAuth(false)
      console.log(error.response?.data)
    }
  }

  //取得產品資料
  const getProducts = async() =>{
    try{
      const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products`)
      setProducts(response.data.products)
    }catch(error){
      console.error("取得產品失敗：", error.response?.data?.message)
    }
  }
  return (
    <>{!isAuth ? (<div className="container login">
        <div className="row justify-content-center">
          <h1 className="h1 mb-3 font-weight-normal">請先登入</h1>
          <div className="col-8">
            <form id="form" className="form-signin" onSubmit={(e) => onSubmit(e)}>
              <div className="form-floating mb-3">
                <input
                  type="email"
                  className="form-control"
                  name="username"
                  placeholder="name@example.com"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  autoFocus
                />
                <label htmlFor="username">Email address</label>
              </div>
              <div className="form-floating">
                <input
                  type="password"
                  className="form-control"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
                <label htmlFor="password">Password</label>
              </div>
              <button
                className="btn btn-lg btn-primary w-100 mt-3"
                type="submit"
              >
                登入
              </button>
            </form>
          </div>
        </div>
        <p className="mt-5 mb-3 text-muted">&copy; 2025~∞ - 六角學院</p>
      </div>
    ):(
      <div className="container">
      <div className="row mt-5">
        
        <div className="col-md-6">
          <button
          className="btn btn-danger mb-5"
          type="button"
          onClick={() => checkLogin()}
          >確認是否登入
          </button>
          <h2>產品列表</h2>
          <table className="table">
            <thead>
              <tr>
                <th>產品名稱</th>
                <th>原價</th>
                <th>售價</th>
                <th>是否啟用</th>
                <th>查看細節</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.title}</td>
                  <td>{product.origin_price}</td>
                  <td>{product.price}</td>
                  <td>{product.is_enabled ? "啟用" : "未啟用"}</td>
                  <td>
                    <button
                      className="btn btn-primary"
                      onClick={() => setTempProduct(product)}
                    >
                      查看細節
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="col-md-6">
          <h2>單一產品細節</h2>
          {tempProduct ? (
            <div className="card mb-3">
              <img
                src={tempProduct.imageUrl}
                className="card-img-top primary-image"
                alt={tempProduct.title}
              />
              <div className="card-body">
                <h5 className="card-title">
                  {tempProduct.title}
                  <span className="badge bg-primary ms-2">{tempProduct.category}</span>
                </h5>
                <p className="card-text">商品描述：{tempProduct.description}</p>
                <p className="card-text">商品內容：{tempProduct.content}</p>
                <div className="d-flex">
                  <p className="card-text text-secondary">
                    <del>{tempProduct.origin_price}</del>
                  </p>
                  元 / {tempProduct.price} 元
                </div>
                <h5 className="mt-3">更多圖片：</h5>
                <div className="d-flex flex-wrap">
                  {tempProduct.imagesUrl && tempProduct.imagesUrl.length > 0 ? (
                    tempProduct.imagesUrl.map((url, index) => (
                      <img key={index} src={url} className="images me-2 mb-2" alt="更多圖片" style={{ width: '100px' }} />
                    ))
                  ) : (
                    <p className="text-muted">暫無其他圖片</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-secondary">請選擇一個商品查看</p>
          )}
        </div>
      </div>
    </div>
    )
      
    }</>
  )
}

export default App
